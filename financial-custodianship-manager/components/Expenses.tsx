
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Expense } from '../types';
import { CURRENCY_SYMBOLS } from '../constants';
import Modal from './ui/Modal';
import Card from './ui/Card';

const Expenses: React.FC = () => {
  const { individuals, expenses, addExpense, deleteExpense, settings } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    individualId: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [invoiceImage, setInvoiceImage] = useState<string | undefined>(undefined);
  const currencySymbol = CURRENCY_SYMBOLS[settings.currency];

  const getIndividualName = (id: string) => individuals.find(ind => ind.id === id)?.name || 'غير معروف';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInvoiceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenModal = () => {
    if (individuals.length > 0) {
      setFormData({
          individualId: individuals[0].id,
          amount: '',
          description: '',
          date: new Date().toISOString().split('T')[0],
      });
      setInvoiceImage(undefined);
      setIsModalOpen(true);
    } else {
      alert('الرجاء إضافة فرد أولاً قبل تسجيل المصروفات.');
    }
  };
  
  const handleCloseModal = () => setIsModalOpen(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount);
    if (formData.individualId && formData.description && !isNaN(amount)) {
      addExpense({
        ...formData,
        amount,
        invoiceImage,
      });
      handleCloseModal();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">المصروفات</h2>
        <button onClick={handleOpenModal} className="bg-teal-600 text-white px-6 py-2 rounded-lg shadow hover:bg-teal-700 transition">
          تسجيل مصروف جديد
        </button>
      </div>

      <Card title="سجل المصروفات">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50 border-b-2 border-gray-200">
              <tr>
                <th className="p-3 text-sm font-semibold tracking-wide">التاريخ</th>
                <th className="p-3 text-sm font-semibold tracking-wide">الفرد</th>
                <th className="p-3 text-sm font-semibold tracking-wide">الوصف</th>
                <th className="p-3 text-sm font-semibold tracking-wide">المبلغ</th>
                <th className="p-3 text-sm font-semibold tracking-wide">الفاتورة</th>
                <th className="p-3 text-sm font-semibold tracking-wide">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {expenses.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(exp => (
                <tr key={exp.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3 text-sm text-gray-700">{new Date(exp.date).toLocaleDateString('ar-SA')}</td>
                  <td className="p-3 text-sm text-gray-700">{getIndividualName(exp.individualId)}</td>
                  <td className="p-3 text-sm text-gray-700">{exp.description}</td>
                  <td className="p-3 text-sm text-red-600">{exp.amount.toLocaleString()} {currencySymbol}</td>
                  <td className="p-3 text-sm">
                    {exp.invoiceImage ? <a href={exp.invoiceImage} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">عرض</a> : 'لا يوجد'}
                  </td>
                  <td className="p-3">
                     <button onClick={() => deleteExpense(exp.id)} className="text-red-500 hover:underline">حذف</button>
                  </td>
                </tr>
              ))}
               {expenses.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">
                    لا يوجد مصروفات مسجلة.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
      
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title="تسجيل مصروف جديد">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="individualId" className="block text-sm font-medium text-gray-700 mb-1">الفرد</label>
            <select id="individualId" value={formData.individualId} onChange={e => setFormData({...formData, individualId: e.target.value})} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500">
              {individuals.map(ind => <option key={ind.id} value={ind.id}>{ind.name}</option>)}
            </select>
          </div>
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

export default Expenses;
