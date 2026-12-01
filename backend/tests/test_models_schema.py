"""Schema verification tests for all 17 EstatesConnect database tables."""

import app.models  # noqa: F401
from app.database.base import Base

EXPECTED_TABLES = {
    "users",
    "user_profiles",
    "seller_kyc",
    "properties",
    "property_documents",
    "property_media",
    "property_amenities",
    "conversations",
    "messages",
    "visit_requests",
    "offers",
    "transactions",
    "reports",
    "notifications",
    "favourites",
    "audit_logs",
    "login_sessions",
}


def test_all_17_tables_are_registered() -> None:
    assert EXPECTED_TABLES.issubset(set(Base.metadata.tables.keys()))
    assert len(EXPECTED_TABLES) == 17


def test_no_password_or_otp_columns_exist() -> None:
    forbidden_fragments = ("password", "otp", "pin_hash")
    for table_name, table in Base.metadata.tables.items():
        for col in table.columns:
            col_name = col.name.lower()
            for fragment in forbidden_fragments:
                assert fragment not in col_name, (
                    f"Unexpected credential column {col.name} in {table_name}"
                )
