"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

const roles = ["USER", "MODEL", "AGENCY_ADMIN", "SUPER_ADMIN"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [draftRoles, setDraftRoles] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    apiRequest("/users")
      .then((data) => setUsers(Array.isArray(data) ? data : data.users || []))
      .catch((err) => setError(err.message || "You do not have permission to view this page."))
      .finally(() => setLoading(false));
  }, []);

  async function saveRole(user) {
    const role = draftRoles[user.id];
    if (!role || role === user.role) return;
    setSaving(user.id);
    setError("");
    setNotice("");
    try {
      const updated = await apiRequest(`/users/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      setUsers((current) => current.map((item) => item.id === user.id ? { ...item, ...updated } : item));
      setDraftRoles((current) => {
        const next = { ...current };
        delete next[user.id];
        return next;
      });
      setNotice(`Updated ${user.email} to ${role}.`);
    } catch (err) {
      setError(err.message || "Unable to update the user's role.");
    } finally {
      setSaving("");
    }
  }

  return (
    <main className="page-content">
      <div className="eyebrow">PLATFORM ADMINISTRATION</div>
      <h1>User management</h1>\n      <p><a href="/admin/subscription-plans">Manage advert subscription plans</a> · <a href="/admin/feedback">Moderate comments &amp; reviews</a></p>
      <p className="lead">Review registered accounts and assign platform roles.</p>
      {error && <div className="nh-admin-message error" role="alert">{error}</div>}
      {notice && <div className="nh-admin-message" role="status">{notice}</div>}
      {loading ? <div className="empty-state"><p>Loading users...</p></div> :
        error && users.length === 0 ? <div className="empty-state"><h2>Access unavailable</h2><p>Sign in with a super administrator account to manage user roles.</p></div> :
        <div className="nh-admin-table-wrap">
          <table className="nh-admin-table">
            <thead><tr><th>Account</th><th>Current role</th><th>Change role</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {users.map((user) => {
                const selectedRole = draftRoles[user.id] || user.role;
                return <tr key={user.id}>
                  <td><strong>{user.displayName || "Unnamed member"}</strong><small>{user.email}</small><small>{user.phone || ""}</small></td>
                  <td><span className="nh-role-pill">{user.role}</span></td>
                  <td><select aria-label={`Role for ${user.email}`} value={selectedRole} onChange={(event) => setDraftRoles((current) => ({ ...current, [user.id]: event.target.value }))}>{roles.map((role) => <option key={role} value={role}>{role}</option>)}</select></td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td><button className="button primary" type="button" disabled={saving === user.id || selectedRole === user.role} onClick={() => saveRole(user)}>{saving === user.id ? "Saving..." : "Save"}</button></td>
                </tr>;
              })}
            </tbody>
          </table>
          {users.length === 0 && <div className="empty-state"><h2>No users yet</h2><p>New member registrations will appear here.</p></div>}
        </div>}
    </main>
  );
}
