const FALLBACK_UPDATE_NOTES = 'リリースノートはありません。';
const UPDATE_NOTES_MAX_LENGTH = 240;
const UPDATE_FAILURE_MESSAGE = 'アップデートを完了できませんでした。アプリはそのまま利用できます。';

export type AppUpdate = {
  version: string;
  date?: string;
  body?: string | null;
  rawJson?: Record<string, unknown>;
  download: () => Promise<void>;
  install: () => Promise<void>;
};

type AppUpdateDependencies = {
  check: () => Promise<AppUpdate | null>;
  relaunch: () => Promise<void>;
  confirm: (message: string) => Promise<boolean>;
  alert: (message: string) => void;
  logError: (error: unknown) => void;
};

type StartupUpdateSequenceDependencies = {
  runInitialFetch: () => Promise<void>;
  startReloadTimer: () => void;
  checkForAppUpdate: () => Promise<void>;
};

export function isMobileUserAgent(
  userAgent: string,
  platform: string,
  maxTouchPoints: number,
): boolean {
  if (/iPhone|iPad|iPod|Android/i.test(userAgent)) return true;
  // iPadOS reports a Macintosh user agent; distinguish it by touch support.
  return platform === 'MacIntel' && maxTouchPoints > 1;
}

export function isRunningOnMobile(): boolean {
  if (typeof navigator === 'undefined') return false;
  return isMobileUserAgent(
    navigator.userAgent ?? '',
    navigator.platform ?? '',
    navigator.maxTouchPoints ?? 0,
  );
}

const defaultDependencies: AppUpdateDependencies = {
  check: async () => {
    // The updater / process plugins are desktop-only and are not
    // registered on iOS/Android, where updates come from the store.
    if (isRunningOnMobile()) return null;
    const { check } = await import('@tauri-apps/plugin-updater');
    return check();
  },
  relaunch: async () => {
    const { relaunch } = await import('@tauri-apps/plugin-process');
    return relaunch();
  },
  confirm: async (message) => {
    const { ask } = await import('@tauri-apps/plugin-dialog');
    return ask(message, {
      title: '未読菩薩の更新',
      kind: 'info',
      okLabel: '更新する',
      cancelLabel: 'キャンセル',
    });
  },
  alert: (message) => window.alert(message),
  logError: (error) => console.error(error),
};

let hasAttemptedCheck = false;
let inFlightCheck: Promise<void> | null = null;
let appUpdateDependencies: AppUpdateDependencies = defaultDependencies;

export function formatUpdateNotes(notes: string | null | undefined): string {
  const normalized = notes?.trim();
  if (!normalized) return FALLBACK_UPDATE_NOTES;
  if (normalized.length <= UPDATE_NOTES_MAX_LENGTH) return normalized;
  return `${normalized.slice(0, UPDATE_NOTES_MAX_LENGTH)}…`;
}

export function getUpdateNotes(update: AppUpdate): string | null | undefined {
  const notes = update.rawJson?.notes;
  return typeof notes === 'string' ? notes : update.body;
}

export function formatAppUpdateDate(date: string | undefined): string {
  if (!date) return '公開日: 不明';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return `公開日: ${date}`;
  return `公開日: ${new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long' }).format(parsed)}`;
}

export function createAppUpdateChecker(
  dependencies: AppUpdateDependencies,
): () => Promise<void> {
  let hasRun = false;
  let inFlight: Promise<void> | null = null;

  return async (): Promise<void> => {
    if (hasRun) return inFlight ?? Promise.resolve();
    if (inFlight) return inFlight;

    hasRun = true;
    inFlight = (async () => {
      try {
        const update = await dependencies.check();
        if (!update) return;

        const approved = await dependencies.confirm(
          `新しいバージョン ${update.version} を利用できます。\n\n${formatAppUpdateDate(update.date)}\n\n${formatUpdateNotes(getUpdateNotes(update))}\n\n今すぐ更新して再起動しますか？`,
        );
        if (!approved) return;

        await update.download();
        await update.install();
        await dependencies.relaunch();
      } catch (error) {
        dependencies.logError(error);
        dependencies.alert(UPDATE_FAILURE_MESSAGE);
      } finally {
        inFlight = null;
      }
    })();

    return inFlight;
  };
}

function runConfiguredAppUpdateCheck(): Promise<void> {
  return createAppUpdateChecker(appUpdateDependencies)();
}

export function checkForAppUpdate(): Promise<void> {
  if (hasAttemptedCheck) return inFlightCheck ?? Promise.resolve();
  if (inFlightCheck) return inFlightCheck;

  hasAttemptedCheck = true;
  inFlightCheck = runConfiguredAppUpdateCheck().finally(() => {
    inFlightCheck = null;
  });
  return inFlightCheck;
}

export function checkForManualAppUpdate(): Promise<AppUpdate | null> {
  return appUpdateDependencies.check();
}

export async function installAppUpdate(
  update: AppUpdate,
  dependencies: Pick<AppUpdateDependencies, 'relaunch'> = appUpdateDependencies,
): Promise<void> {
  await update.download();
  await update.install();
  await dependencies.relaunch();
}

export function createStartupUpdateSequence(
  dependencies: StartupUpdateSequenceDependencies,
): (hasEnabledSites: boolean) => Promise<void> {
  return async (hasEnabledSites): Promise<void> => {
    if (hasEnabledSites) {
      await dependencies.runInitialFetch();
      dependencies.startReloadTimer();
    }
    void dependencies.checkForAppUpdate();
  };
}

export function configureAppUpdateDependencies(
  dependencies: AppUpdateDependencies,
): void {
  appUpdateDependencies = dependencies;
}

export function resetAppUpdateStateForTests(): void {
  hasAttemptedCheck = false;
  inFlightCheck = null;
  appUpdateDependencies = defaultDependencies;
}
