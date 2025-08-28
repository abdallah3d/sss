
import React, { useEffect, useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { CURRENCY_SYMBOLS } from '../constants';
import Card from './ui/Card';
import Modal from './ui/Modal';

interface ClientPortalProps {
  clientId: string;
  orgId: string;
}

const ClientPortal: React.FC<ClientPortalProps> = ({ clientId, orgId }) => {
  const { switchOrganization, individuals, expenses, settings, getActiveOrganization, addExpense } = useAppContext();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [invoiceImage, setInvoiceImage] = useState<string | undefined>(undefined);
  
  useEffect(() => {
    switchOrganization(orgId);
  }, [orgId, switchOrganization]);

  const organization = useMemo(() => getActiveOrganization(), [getActiveOrganization]);
  const client = useMemo(() => individuals.find(ind => ind.id === clientId), [individuals, clientId]);
  const clientExpenses = useMemo(() => expenses.filter(exp => exp.individualId === clientId).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [expenses, clientId]);

  const totalSpent = useMemo(() => clientExpenses.reduce((sum, exp) => sum + exp.amount, 0), [clientExpenses]);
  const remainingBalance = client ? client.allocatedAmount - totalSpent : 0;
  
  const currencySymbol = settings ? CURRENCY_SYMBOLS[settings.currency] : '';

  const handleOpenModal = () => {
    setFormData({ amount: '', description: '', date: new Date().toISOString().split('T')[0] });
    setInvoiceImage(undefined);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => setIsModalOpen(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setInvoiceImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount);
    if (formData.description && !isNaN(amount) && client) {
      addExpense({ ...formData, amount, individualId: client.id, invoiceImage });
      handleCloseModal();
    }
  };

  if (!organization || !client) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 font-sans">
        <div className="text-center p-8 bg-white rounded-lg shadow-xl">
          <h1 className="text-2xl font-bold text-gray-700 mb-2">الرابط غير صالح أو جارِ التحميل</h1>
          <p className="text-gray-500">الرجاء التأكد من صحة الرابط الذي تستخدمه. قد يستغرق تحميل البيانات لحظات.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
            <h1 className="text-4xl font-bold text-teal-700">بوابة العميل</h1>
            <p className="text-xl text-gray-600">مرحباً بك، {client.name} ({organization.name})</p>
        </header>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard title="المبلغ المخصص" value={`${client.allocatedAmount.toLocaleString()} ${currencySymbol}`} color="text-blue-600" />
            <StatCard title="إجمالي المصروفات" value={`${totalSpent.toLocaleString()} ${currencySymbol}`} color="text-red-600" />
            <StatCard title="المبلغ المتبقي" value={`${remainingBalance.toLocaleString()} ${currencySymbol}`} color="text-green-600" />
        </div>

        <Card title="سجل المصروفات">
            <div className="flex justify-end mb-4">
                 <button onClick={handleOpenModal} className="bg-teal-600 text-white px-6 py-2 rounded-lg shadow hover:bg-teal-700 transition">
                    تسجيل مصروف جديد
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-right">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                        <tr>
                            <th className="p-3 text-sm font-semibold tracking-wide">التاريخ</th>
                            <th className="p-3 text-sm font-semibold tracking-wide">الوصف</th>
                            <th className="p-3 text-sm font-semibold tracking-wide">المبلغ</th>
                            <th className="p-3 text-sm font-semibold tracking-wide">الفاتورة</th>
                        </tr>
                    </thead>
                    <tbody>
                        {clientExpenses.map(exp => (
                            <tr key={exp.id} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="p-3 text-sm text-gray-700">{new Date(exp.date).toLocaleDateString('ar-SA')}</td>
                                <td className="p-3 text-sm text-gray-700">{exp.description}</td>
                                <td className="p-3 text-sm text-red-600">{exp.amount.toLocaleString()} {currencySymbol}</td>
                                <td className="p-3 text-sm">
                                    {exp.invoiceImage ? <a href={exp.invoiceImage} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">عرض</a> : 'لا يوجد'}
                                </td>
                            </tr>
                        ))}
                        {clientExpenses.length === 0 && (
                            <tr><td colSpan={4} className="p-4 text-center text-gray-500">لا يوجد مصروفات مسجلة.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title="تسجيل مصروف جديد">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">التاريخ</label>
            <input type="date" id="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"/>
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
            <input type="text" id="description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"/>
          </div>
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">المبلغ ({currencySymbol})</label>
            <input type="number" id="amount" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"/>
          </div>
          <div>
            <label htmlFor="invoice" className="block text-sm font-medium text-gray-700 mb-1">إرفاق صورة الفاتورة (اختياري)</label>
            <input type="file" id="invoice" onChange={handleFileChange} accept="image/*" className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"/>
          </div>
          <div className="flex justify-end pt-4 space-s-3">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">إلغاء</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">تسجيل</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string, color: string }> = ({ title, value, color }) => (
  <div className="bg-white p-6 rounded-lg shadow-md text-center">
    <h4 className="text-gray-500 font-medium text-lg">{title}</h4>
    <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
  </div>
);

export default ClientPortal;
