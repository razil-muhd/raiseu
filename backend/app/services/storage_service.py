import os

from dotenv import load_dotenv
from supabase import Client, create_client


load_dotenv()


SUPABASE_URL = os.getenv(
    "SUPABASE_URL"
)

SUPABASE_SECRET_KEY = os.getenv(
    "SUPABASE_SECRET_KEY"
)

SUPABASE_BUCKET = os.getenv(
    "SUPABASE_BUCKET",
    "raiseu-resumes",
)


if not SUPABASE_URL:
    raise RuntimeError(
        "SUPABASE_URL is not configured."
    )

if not SUPABASE_SECRET_KEY:
    raise RuntimeError(
        "SUPABASE_SECRET_KEY is not configured."
    )


supabase: Client = create_client(
    SUPABASE_URL,
    SUPABASE_SECRET_KEY,
)


def upload_resume(
    file_bytes: bytes,
    storage_path: str,
    content_type: str = "application/pdf",
) -> str:
    supabase.storage.from_(
        SUPABASE_BUCKET
    ).upload(
        storage_path,
        file_bytes,
        {
            "content-type": content_type,
            "upsert": "false",
        },
    )

    return storage_path


def download_resume(
    storage_path: str,
) -> bytes:
    return (
        supabase.storage
        .from_(SUPABASE_BUCKET)
        .download(storage_path)
    )


def delete_resume(
    storage_path: str,
) -> None:
    supabase.storage.from_(
        SUPABASE_BUCKET
    ).remove([storage_path])