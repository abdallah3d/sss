
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Individual } from '../types';
import { CURRENCY_SYMBOLS } from '../constants';
import Modal from './ui/Modal';
import Card from './ui/Card';

const CopyLinkButton: React.FC<{ individualId: string }> = ({ individualId }) => {
    const { activeOrganizationId } = useAppContext();
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (!activeOrganizationId) return;
        const link = `${window.location.origin}${window.location.pathname}?orgId=${activeOrganizationId}&clientId=${individualId}`;
        navigator.clipboard.writeText(link).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2500); // Reset after 2.5 seconds
        });
    };

    return (
        <button 
            onClick={handleCopy}
            className={`px-3 py-1 text-sm rounded-md transition w-24 text-center ${copied ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
            {copied ? 'تم النسخ!' : 'نسخ الرابط'}
        </button>
    );
}

const Individuals: React.FC = () => {
  const { individuals, addIndividual, updateIndividual, deleteIndividual, expenses, settings } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndividual, setCurrentIndividual] = useState<Individual | null>(null);
  const [formData, setFormData] = useState({ name: '', allocatedAmount: '' });
  const currencySymbol = CURRENCY_SYMBOLS[settings.currency];

  const individualExpenses = useMemo(() => {
    const expenseMap = new Map<string, number>();
    expenses.forEach(expense => {
      const current = expenseMap.get(expense.individualId) || 0;
      expenseMap.set(expense.individualId, current + expense.amount);
    });
    return expenseMap;
  }, [expenses]);
  
  const handleOpenModal = (individual: Individual | null = null) => {
    setCurrentIndividual(individual);
    setFormData({
      name: individual?.name || '',
      allocatedAmount: individual?.allocatedAmount.toString() || '',
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentIndividual(null);
    setFormData({ name: '', allocatedAmount: '' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(formData.allocatedAmount);
    if (formData.name && !isNaN(amount)) {
      if (currentIndividual) {
        updateIndividual({ ...currentIndividual, name: formData.name, allocatedAmount: amount });
      } else {
        addIndividual({ name: formData.name, allocatedAmount: amount });
      }
      handleCloseModal();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">الأفراد</h2>
        <button onClick={() => handleOpenModal()} className="bg-teal-600 text-white px-6 py-2 rounded-lg shadow hover:bg-teal-700 transition">
          إضافة فرد جديد
        </button>
      </div>
      
      <Card title="قائمة الأفراد">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50 border-b-2 border-gray-200">
              <tr>
                <th className="p-3 text-sm font-semibold tracking-wide">الاسم</th>
                <th className="p-3 text-sm font-semibold tracking-wide">المبلغ المخصص</th>
                <th className="p-3 text-sm font-semibold tracking-wide">المبلغ المصروف</th>
                <th className="p-3 text-sm font-semibold tracking-wide">المتبقي</th>
                <th className="p-3 text-sm font-semibold tracking-wide">رابط العميل</th>
                <th className="p-3 text-sm font-semibold tracking-wide">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {individuals.map(ind => {
                const spent = individualExpenses.get(ind.id) || 0;
                const remaining = ind.allocatedAmount - spent;
                return (
                  <tr key={ind.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="p-3 text-sm text-gray-700">{ind.name}</td>
                    <td className="p-3 text-sm text-gray-700">{ind.allocatedAmount.toLocaleString()} {currencySymbol}</td>
                    <td className="p-3 text-sm text-red-600">{spent.toLocaleString()} {currencySymbol}</td>
                    <td className="p-3 text-sm font-bold text-green-600">{remaining.toLocaleString()} {currencySymbol}</td>
                    <td className="p-3 text-sm"><CopyLinkButton individualId={ind.id} /></td>
                    <td className="p-3 text-sm text-gray-700 space-s-2">
                      <button onClick={() => handleOpenModal(ind)} className="text-blue-500 hover:underline">تعديل</button>
                      <button onClick={() => deleteIndividual(ind.id)} className="text-red-500 hover:underline">حذف</button>
                    </td>
                  </tr>
                )
              })}
               {individuals.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">
                    لا يوجد أفراد. قم بإضافة فرد جديد للبدء.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
      
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={currentIndividual ? 'تعديل بيانات الفرد' : 'إضافة فرد جديد'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">اسم الفرد</label>
            <input type="text" id="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"/>
          </div>
          <div>
            <label htmlFor="allocatedAmount" className="block text-sm font-medium text-gray-700 mb-1">المبلغ المخصص ({currencySymbol})</label>
            <input type="number" id="allocatedAmount" value={formData.allocatedAmount} onChange={e => setFormData({...formData, allocatedAmount: e.target.value})} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"/>
          </div>
          <div className="flex justify-end pt-4 space-s-3">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">إلغاء</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">{currentIndividual ? 'حفظ التعديلات' : 'إضافة'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Individuals;
