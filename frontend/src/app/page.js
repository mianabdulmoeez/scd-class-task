"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const TODOS_API = "/api/todos";
const REGISTER_API = "/api/auth/register";
const LOGIN_API = "/api/auth/login";
const PROFILE_API = "/api/auth/profile";
const TOKEN_KEY = "todo_auth_token";

export default function Page() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [formData, setFormData] = useState({ title: "", description: "" });
  const [authMode, setAuthMode] = useState("login");

  const [token, setToken] = useState("");
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState("");
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const fetchTodos = async () => {
    try {
      setError(null);
      setLoading(true);

      const response = await fetch(TODOS_API);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      setTodos(data);
    } catch (err) {
      setError(
        `Could not load todos. Make sure the backend is running on port 3001. Details: ${err.message}`,
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async (authToken) => {
    if (!authToken) {
      setProfile(null);
      return false;
    }

    try {
      setAuthLoading(true);
      setAuthError("");

      const response = await fetch(PROFILE_API, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      setProfile(data);
      return true;
    } catch (err) {
      localStorage.removeItem(TOKEN_KEY);
      setToken("");
      setProfile(null);
      setAuthError(`Session expired or invalid token. Details: ${err.message}`);
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);

      if (storedToken) {
        setToken(storedToken);
        const isValid = await fetchProfile(storedToken);
        if (isValid) {
          await fetchTodos();
        } else {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }

      setAuthReady(true);
    };

    void init();
  }, []);

  const refreshList = () => {
    setIsDialogOpen(false);
    setEditingTodo(null);
    setFormData({ title: "", description: "" });
    void fetchTodos();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const url = editingTodo ? `${TODOS_API}/${editingTodo.id}` : TODOS_API;
      const method = editingTodo ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      refreshList();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this todo?")) {
      return;
    }

    try {
      const response = await fetch(`${TODOS_API}/${id}`, { method: "DELETE" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      refreshList();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    setAuthMessage("");

    try {
      const response = await fetch(REGISTER_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }

      setAuthMessage("Registration successful. Please log in.");
      setAuthMode("login");
      setLoginData({ email: registerData.email, password: "" });
      setRegisterData({ name: "", email: "", password: "" });
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    setAuthMessage("");

    try {
      const response = await fetch(LOGIN_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }

      localStorage.setItem(TOKEN_KEY, data.access_token);
      setToken(data.access_token);
      setProfile(data.user);
      setLoginData({ email: "", password: "" });
      setAuthMessage("");
      await fetchTodos();
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setProfile(null);
    setTodos([]);
    setError(null);
    setAuthMessage("Logged out.");
    setAuthError("");
    setAuthMode("login");
    setLoading(false);
  };

  const openEdit = (todo) => {
    setEditingTodo(todo);
    setFormData({ title: todo.title, description: todo.description });
    setIsDialogOpen(true);
  };

  const openAdd = () => {
    setEditingTodo(null);
    setFormData({ title: "", description: "" });
    setIsDialogOpen(true);
  };

  if (!authReady) {
    return (
      <div
        suppressHydrationWarning
        className="flex min-h-screen items-center justify-center bg-stone-50 p-6"
      >
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-stone-900" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-stone-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md">
          <Card className="border-stone-200 bg-white shadow-sm">
            <CardHeader className="space-y-4">
              <div className="flex rounded-full border border-stone-200 bg-stone-100 p-1">
                <button
                  type="button"
                  onClick={() => setAuthMode("login")}
                  className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition ${
                    authMode === "login"
                      ? "bg-white text-stone-950 shadow-sm"
                      : "text-stone-600"
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode("register")}
                  className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition ${
                    authMode === "register"
                      ? "bg-white text-stone-950 shadow-sm"
                      : "text-stone-600"
                  }`}
                >
                  Register
                </button>
              </div>
              <div>
                <CardTitle className="text-2xl">
                  {authMode === "login" ? "Welcome back" : "Create your account"}
                </CardTitle>
                <CardDescription className="pt-1 text-base">
                  {authMode === "login"
                    ? "Log in to access the protected todo workspace."
                    : "Register first, then log in with the same account."}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {authMessage ? (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                  {authMessage}
                </div>
              ) : null}

              {authError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {authError}
                </div>
              ) : null}

              {authMode === "register" ? (
                <form onSubmit={handleRegister} className="space-y-4">
                  <Input
                    placeholder="Name"
                    value={registerData.name}
                    onChange={(event) =>
                      setRegisterData({ ...registerData, name: event.target.value })
                    }
                    required
                  />
                  <Input
                    placeholder="Email"
                    type="email"
                    value={registerData.email}
                    onChange={(event) =>
                      setRegisterData({ ...registerData, email: event.target.value })
                    }
                    required
                  />
                  <Input
                    placeholder="Password"
                    type="password"
                    value={registerData.password}
                    onChange={(event) =>
                      setRegisterData({ ...registerData, password: event.target.value })
                    }
                    required
                  />
                  <Button type="submit" disabled={authLoading} className="w-full">
                    Register
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <Input
                    placeholder="Email"
                    type="email"
                    value={loginData.email}
                    onChange={(event) =>
                      setLoginData({ ...loginData, email: event.target.value })
                    }
                    required
                  />
                  <Input
                    placeholder="Password"
                    type="password"
                    value={loginData.password}
                    onChange={(event) =>
                      setLoginData({ ...loginData, password: event.target.value })
                    }
                    required
                  />
                  <Button type="submit" disabled={authLoading} className="w-full">
                    Login
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <Card className="border-stone-200 bg-white shadow-sm">
          <CardHeader className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-stone-500">
                Todo Workspace
              </p>
              <CardTitle className="text-3xl text-stone-950">
                Welcome, {profile.name}
              </CardTitle>
              <CardDescription className="text-base">
                Logged in as {profile.email}. Your todo dashboard is now available.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="outline" onClick={() => fetchProfile(token)} disabled={authLoading}>
                Refresh Profile
              </Button>
              <Button variant="destructive" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-stone-200 bg-white shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-3xl">Your Todos</CardTitle>
                <CardDescription className="text-lg">
                  Create, update, and delete tasks after login.
                </CardDescription>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" onClick={openAdd}>
                    + Add Todo
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>{editingTodo ? "Edit Todo" : "Add New Todo"}</DialogTitle>
                    <DialogDescription>
                      {editingTodo ? "Update details below" : "Create a new todo item."}
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <Input
                      placeholder="Title"
                      value={formData.title}
                      onChange={(event) =>
                        setFormData({ ...formData, title: event.target.value })
                      }
                      required
                    />
                    <Input
                      placeholder="Description"
                      value={formData.description}
                      onChange={(event) =>
                        setFormData({ ...formData, description: event.target.value })
                      }
                      required
                    />
                    <DialogFooter className="gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">{editingTodo ? "Update" : "Create"}</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
        </Card>

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="font-medium text-red-700">Error: {error}</p>
            <Button onClick={() => void fetchTodos()} variant="outline" size="sm" className="mt-2">
              Retry
            </Button>
          </div>
        ) : null}

        {loading ? (
          <Card className="border-stone-200 bg-white py-16 shadow-sm">
            <CardContent className="flex justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-stone-900" />
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {todos.map((todo) => (
              <Card key={todo.id} className="group border-stone-200 bg-white shadow-sm transition hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-bold">#{todo.id}</CardTitle>
                    <div className="flex gap-2 opacity-100 md:opacity-0 md:transition-all md:group-hover:opacity-100">
                      <Button variant="outline" size="sm" onClick={() => openEdit(todo)}>
                        Edit
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(todo.id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <h3 className="mb-2 line-clamp-1 text-xl font-semibold">{todo.title}</h3>
                  <p className="mb-4 line-clamp-2 text-muted-foreground">{todo.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!loading && todos.length === 0 ? (
          <Card className="border-stone-200 bg-white py-16 text-center shadow-sm">
            <CardTitle className="mb-2 text-2xl">No Todos Yet</CardTitle>
            <CardDescription className="mb-6 text-lg">
              Start by creating your first task.
            </CardDescription>
            <div className="flex justify-center">
              <Button onClick={openAdd} size="lg">
                Create First Todo
              </Button>
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
