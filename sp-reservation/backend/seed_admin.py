"""Creates (or promotes) the first admin account.

Run it from the backend folder:
    python seed_admin.py you@up.edu.ph "First Name" "Last Name"

The account has no Google id yet. The first time that person signs in with the
same Google email, the login endpoint links it automatically.
"""
import argparse
import asyncio
from datetime import datetime, timezone

from app.db import client, create_indexes, users


async def main(email: str, first_name: str, last_name: str) -> None:
    await create_indexes()
    email = email.strip().lower()

    await users.update_one(
        {"email": email},
        {
            # Only used if the account does not exist yet
            "$setOnInsert": {
                "firstName": first_name,
                "middleInitial": "",
                "lastName": last_name,
                "email": email,
                "profilePicture": None,
                "userClassification": "Staff/Researcher",
                "studentId": None,
                "degreeProgram": None,
                "major": None,
                "institution": None,
                "adviserName": None,
                "googleId": None,
                "createdAt": datetime.now(timezone.utc),
            },
            # Always applied
            "$set": {"role": "admin", "approvalStatus": "approved"},
        },
        upsert=True,
    )
    print(f"{email} is now an approved admin.")
    await client.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("email")
    parser.add_argument("first_name")
    parser.add_argument("last_name")
    args = parser.parse_args()
    asyncio.run(main(args.email, args.first_name, args.last_name))
