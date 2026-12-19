import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaSearch, FaTrash, FaEnvelope, FaPhone, FaMapMarkerAlt, FaGoogle } from "react-icons/fa";
import { getAllUsers, deleteUser } from "../../redux/slices/userSlice";
import { formatDate } from "../../utils/format";
import Avatar from "../../components/ui/Avatar";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import { Spinner } from "../../components/Loader";

const ROLES = [
  { id: "all", label: "All" },
  { id: "farmer", label: "Farmers" },
  { id: "buyer", label: "Buyers" },
  { id: "admin", label: "Admins" },
];
const ROLE_BADGE = { farmer: "badge-green", buyer: "badge-blue", admin: "badge-orange" };

const UsersPage = () => {
  const dispatch = useDispatch();
  const { users = [], loading } = useSelector((state) => state.users);
  const me = useSelector((state) => state.auth.user);
  const [params, setParams] = useSearchParams();
  const role = params.get("role") || "all";
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    dispatch(getAllUsers());
  }, [dispatch]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter(
      (u) =>
        (role === "all" || u.role === role) &&
        (!term || u.name?.toLowerCase().includes(term) || u.email?.toLowerCase().includes(term) || u.phone?.includes(term))
    );
  }, [users, role, search]);

  const setRole = (id) => setParams(id === "all" ? {} : { role: id }, { replace: true });

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deleteUser(toDelete._id)).unwrap();
    } catch {
      /* toast shown by the slice */
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <div className="page">
      <div className="mb-5 animate-fade-up">
        <h1 className="page-title">Users</h1>
        <p className="page-subtitle">{users.length} accounts</p>
      </div>

      <div className="mb-5 space-y-3">
        <div className="relative max-w-md">
          <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            className="input pl-11"
            placeholder="Search name, email or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search users"
          />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {ROLES.map((r) => (
            <button key={r.id} onClick={() => setRole(r.id)} className={`chip ${role === r.id ? "chip-active" : ""}`} aria-pressed={role === r.id}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading && users.length === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton h-40" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState icon="🔍" title="No users found" description="Try a different search or filter." />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((u, i) => {
            const place = [u.address?.city, u.address?.state].filter(Boolean).join(", ");
            const isMe = u._id === me?._id;
            return (
              <li key={u._id} className="card flex flex-col p-4 animate-fade-up" style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}>
                <div className="flex items-start gap-3">
                  <Avatar user={u} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-gray-900 dark:text-white">
                      {u.name} {isMe && <span className="text-xs font-normal text-gray-400">(you)</span>}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Joined {formatDate(u.createdAt)}</p>
                  </div>
                  <span className={`badge capitalize ${ROLE_BADGE[u.role] || "badge-gray"}`}>{u.role}</span>
                </div>
                <div className="mt-3 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <a href={`mailto:${u.email}`} className="flex items-center gap-2 truncate hover:text-green-600">
                    <FaEnvelope className="shrink-0 text-gray-400" /> <span className="truncate">{u.email}</span>
                  </a>
                  {u.phone && (
                    <a href={`tel:${u.phone}`} className="flex items-center gap-2 hover:text-green-600">
                      <FaPhone className="shrink-0 rotate-90 text-gray-400" /> {u.phone}
                    </a>
                  )}
                  {place && (
                    <p className="flex items-center gap-2 truncate">
                      <FaMapMarkerAlt className="shrink-0 text-gray-400" /> {place}
                    </p>
                  )}
                  {u.googleId && (
                    <p className="flex items-center gap-2">
                      <FaGoogle className="shrink-0 text-gray-400" /> Google linked
                    </p>
                  )}
                </div>
                {!isMe && u.role !== "admin" && (
                  <button onClick={() => setToDelete(u)} className="btn btn-sm mt-4 self-end text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">
                    <FaTrash /> Delete
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={Boolean(toDelete)}
        onClose={() => !deleting && setToDelete(null)}
        dismissible={!deleting}
        size="sm"
        title="Delete user?"
        footer={
          <div className="flex gap-3">
            <button onClick={() => setToDelete(null)} disabled={deleting} className="btn btn-secondary flex-1">
              Cancel
            </button>
            <button onClick={confirmDelete} disabled={deleting} className="btn btn-danger flex-1">
              {deleting ? <Spinner className="h-5 w-5 border-2 border-white/40 border-t-white" /> : "Delete"}
            </button>
          </div>
        }
      >
        <p className="text-gray-600 dark:text-gray-300">
          <span className="font-semibold text-gray-900 dark:text-white">{toDelete?.name}</span>
          {toDelete?.role === "farmer"
            ? " and all of their products, sales and farm profile will be permanently removed."
            : " will be permanently removed."}
        </p>
      </Modal>
    </div>
  );
};

export default UsersPage;
