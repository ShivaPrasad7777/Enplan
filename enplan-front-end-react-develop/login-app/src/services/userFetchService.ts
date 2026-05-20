import { queryUserManagementByEmail } from './dataQueryUtils';
import { resolveString } from './apiResponseUtils';

export interface UserInfoDto {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  // encrypted password stored in DB (sha256Base64 as used by Set Password)
  password?: string | null;
}

export async function fetchUserByEmail(email: string): Promise<UserInfoDto | null> {
  try {
    // Normalize email to lowercase for consistent querying
    const normalizedEmail = String(email).toLowerCase().trim();
    
    // Query the user_management table (email column is `emailid` in that table)
    const cols = [
      { dboName: 'user_management', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
      { dboName: 'user_management', columnName: 'firstname', dataType: 'string', aliasName: 'firstname', output: true },
      { dboName: 'user_management', columnName: 'lastname', dataType: 'string', aliasName: 'lastname', output: true },
      { dboName: 'user_management', columnName: 'emailid', dataType: 'string', aliasName: 'emailid', output: true },
      { dboName: 'user_management', columnName: 'password', dataType: 'string', aliasName: 'password', output: true }
    ];

    // Delegate the query execution to shared helper
    const records = await queryUserManagementByEmail(cols, normalizedEmail);
    if (!records || records.length === 0) return null;

    const r = records[0];

    return {
      id: Number(r.id ?? r.Id ?? 0),
      firstname: resolveString(r, 'firstname', 'firstName', 'FirstName', 'First_Name', 'First_name'),
      lastname: resolveString(r, 'lastname', 'lastName', 'LastName', 'Last_Name', 'Last_name'),
      // map the user_management `emailid` into the `email` field expected by callers
      email: resolveString(r, 'emailid', 'EmailId', 'email', 'Email', 'eMail'),
      password: resolveString(r, 'password', 'Password') || null
    };
  } catch (err) {
    console.error('Failed to fetch user by email', email, err);
    return null;
  }
}

export default { fetchUserByEmail };
