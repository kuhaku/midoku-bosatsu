use std::path::{Path, PathBuf};

pub fn bundled_path(cache_dir: &Path, filename: &str) -> Result<PathBuf, String> {
    // Android's resource resolver returns asset:// URLs, not std::fs paths.
    // Keep the bundled defaults separate from editable user configuration.
    let contents: &[u8] = match filename {
        "global.toml" => include_bytes!("../resources/global.toml"),
        "bbs.toml" => include_bytes!("../resources/bbs.toml"),
        "reader-style.css" => include_bytes!("../resources/reader-style.css"),
        "notify.wav" => include_bytes!("../resources/notify.wav"),
        _ => return Err(format!("未対応の同梱ファイル: {filename}")),
    };
    let directory = cache_dir.join("bundled-resources");
    std::fs::create_dir_all(&directory)
        .map_err(|e| format!("同梱ファイルの展開先を作成できません: {e}"))?;
    let path = directory.join(filename);
    if std::fs::read(&path).ok().as_deref() != Some(contents) {
        std::fs::write(&path, contents)
            .map_err(|e| format!("同梱ファイル {filename} を展開できません: {e}"))?;
    }
    Ok(path)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;

    #[test]
    fn bundled_files_are_readable_without_an_apk_filesystem_path() {
        let dir =
            std::env::temp_dir().join(format!("midoku-android-resources-{}", std::process::id()));
        for (name, expected) in [
            (
                "global.toml",
                include_bytes!("../resources/global.toml").as_slice(),
            ),
            (
                "bbs.toml",
                include_bytes!("../resources/bbs.toml").as_slice(),
            ),
            (
                "reader-style.css",
                include_bytes!("../resources/reader-style.css").as_slice(),
            ),
            (
                "notify.wav",
                include_bytes!("../resources/notify.wav").as_slice(),
            ),
        ] {
            let path = bundled_path(&dir, name).unwrap();
            assert_eq!(fs::read(&path).unwrap(), expected);
            fs::write(&path, b"old bundled version").unwrap();
            assert_eq!(
                fs::read(bundled_path(&dir, name).unwrap()).unwrap(),
                expected
            );
        }
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn unknown_resource_names_are_rejected() {
        assert!(bundled_path(Path::new("/unused"), "../global.toml").is_err());
    }
}
