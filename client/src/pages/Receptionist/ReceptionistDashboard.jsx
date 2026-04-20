import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';

const ReceptionistDashboard = () => {
  const { user } = useAuth();
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Receptionist Dashboard</h2>
      <p className="text-gray-500">Welcome, <span className="font-medium text-blue-600">{user?.username}</span></p>
      <p className="mt-4 text-gray-500">Use the Appointments tab to manage all appointments and add new patients.</p>
    </Layout>
  );
};

export default ReceptionistDashboard;
