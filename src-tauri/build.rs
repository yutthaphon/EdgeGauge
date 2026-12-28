use std::path::Path;

fn main() {
    println!("cargo:rerun-if-changed=../ui/dist");

    if std::env::var_os("CARGO_FEATURE_CUSTOM_PROTOCOL").is_some() {
        let index = Path::new("../ui/dist/index.html");
        if !index.exists() {
            panic!(
                "Missing embedded frontend bundle at {:?}. Run `bun run build` before building with custom-protocol.",
                index
            );
        }
    }

    tauri_build::build();
}
