import { useAuth } from '../context/AuthContext';
import { Button } from 'antd';

export default function Dashboard() {
  const { admin, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
        <p className="text-gray-600 mb-8">Welcome, {admin?.name}</p>
        <Button type="primary" danger onClick={logout}>Logout</Button>
      </div>
    </div>
  );
}