"""Reuse the existing local Streamlit Firebase settings for the new app.

Only Firebase's public web configuration is copied. The Admin key stays in
.streamlit/secrets.toml, and the API reads the existing root .env for Groq.
"""

import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / ".streamlit" / "secrets.toml"
WEB_ENV = ROOT / "web" / ".env.local"
API_ENV = ROOT / "api" / ".env"


def main() -> None:
    if not SOURCE.exists():
        raise SystemExit("No local Streamlit secrets file found.")
    data = tomllib.loads(SOURCE.read_text(encoding="utf-8"))
    config = data["firebase_config"]
    web = {
        "NEXT_PUBLIC_API_URL": "http://localhost:8000",
        "NEXT_PUBLIC_FIREBASE_API_KEY": config["api_key"],
        "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN": config["auth_domain"],
        "NEXT_PUBLIC_FIREBASE_PROJECT_ID": config["project_id"],
        "NEXT_PUBLIC_FIREBASE_APP_ID": config["app_id"],
    }
    api = {
        "FIREBASE_CREDENTIALS_TOML": SOURCE.as_posix(),
        "FIREBASE_PROJECT_ID": config["project_id"],
        "WEB_ORIGIN": "http://localhost:3000",
    }
    for target, values in ((WEB_ENV, web), (API_ENV, api)):
        if target.exists():
            print(f"Kept existing {target.relative_to(ROOT)}")
            continue
        target.write_text(
            "\n".join(f"{key}={value}" for key, value in values.items()) + "\n",
            encoding="utf-8",
        )
        print(f"Created {target.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
