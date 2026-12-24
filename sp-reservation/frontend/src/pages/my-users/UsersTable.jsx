//UsersTable.jsx

import { TD } from "./Styles";
import UserTableRow from "./UserTableRow";
import { USER_TABLE_HEADINGS } from "./Utils";

export default function UsersTable({
  users,
  getFullName,
  onChangeRole,
  onDeleteUser,
  onViewUser,
}) {
  return (
    <div className="mt-4.5 overflow-x-auto">
      <table className="w-full min-w-180 border-collapse text-[12px] text-[#1f2937]">
        <thead>
          <tr>
            {USER_TABLE_HEADINGS.map((heading) => (
              <th
                key={heading}
                scope="col"
                className="bg-[#f3f4f6] px-3 py-2.5 text-left text-[10px] font-bold tracking-[0.06em] text-[#9ca3af] uppercase"
              >
                {heading}
              </th>
            ))}
            <th
              scope="col"
              className="bg-[#f3f4f6] px-3 py-2.5 text-left text-[10px] font-bold tracking-[0.06em] text-[#9ca3af] uppercase"
            >
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && (
            <tr>
              <td colSpan={5} className={TD + " text-center text-[#6b7280]"}>
                No users match your search.
              </td>
            </tr>
          )}

          {users.map((user) => (
            <UserTableRow
              key={user.userId}
              user={user}
              fullName={getFullName(user)}
              onChangeRole={onChangeRole}
              onDelete={onDeleteUser}
              onView={onViewUser}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}