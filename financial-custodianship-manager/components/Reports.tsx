
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { CURRENCY_SYMBOLS } from '../constants';
import Card from './ui/Card';

const Reports: React.FC = () => {
  const { individuals, expenses, settings } = useAppContext();
  const [selectedIndividual, setSelectedIndividual] = useState<string>('all');
  const currencySymbol = CURRENCY_SYMBOLS[settings.currency];

  const filteredExpenses = useMemo(() => {
    if (selectedIndividual === 'all') {
      return expenses;
    }
    return expenses.filter(exp => exp.individualId === selectedIndividual);
  }, [expenses, selectedIndividual]);

  const reportData = useMemo(() => {
    const data = selectedIndividual === 'all' 
      ? individuals 
      : individuals.filter(ind => ind.id === selectedIndividual);

    return data.map(ind => {
      const individualExpenses = expenses.filter(exp => exp.individualId === ind.id);
      const totalSpent = individualExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const remaining = ind.allocatedAmount - totalSpent;
      return {
        ...ind,
        totalSpent,
        remaining,
        expenseCount: individualExpenses.length,
      };
    });
  }, [individuals, expenses, selectedIndividual]);
  
  const totalSummary = useMemo(() => {
    const allocated = reportData.reduce((sum, d) => sum + d.allocatedAmount, 0);
    const spent = reportData.reduce((sum, d) => sum + d.totalSpent, 0);
    return {
      allocated,
      spent,
      remaining: allocated - spent,
    };
  }, [reportData]);

  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "الاسم,المبلغ المخصص,المبلغ المصروف,المتبقي,عدد المصروفات\n";
    
    reportData.forEach(row => {
      const csvRow = [row.name, row.allocatedAmount, row.totalSpent, row.remaining, row.expenseCount].join(",");
      csvContent += csvRow + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">التقارير والإحصائيات</h2>
         <button onClick={exportToCSV} className="bg-green-600 text-white px-6 py-2 rounded-lg shadow hover:bg-green-700 transition">
          تصدير إلى CSV
        </button>
      </div>

      <Card title="فلترة التقرير">
        <div className="flex items-center space-s-4">
          <label htmlFor="individualFilter" className="font-medium text-gray-700">عرض تقرير لـ:</label>
          <select 
            id="individualFilter" 
            value={selectedIndividual} 
            onChange={e => setSelectedIndividual(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"
          >
            <option value="all">جميع الأفراد</option>
            {individuals.map(ind => <option key={ind.id} value={ind.id}>{ind.name}</option>)}
          </select>
        </div>
      </Card>

      <Card title="ملخص التقرير">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
                <p className="text-gray-500">إجمالي المخصص</p>
                <p className="text-2xl font-bold text-blue-600">{totalSummary.allocated.toLocaleString()} {currencySymbol}</p>
            </div>
             <div>
                <p className="text-gray-500">إجمالي المصروفات</p>
                <p className="text-2xl font-bold text-red-600">{totalSummary.spent.toLocaleString()} {currencySymbol}</p>
            </div>
             <div>
                <p className="text-gray-500">إجمالي المتبقي</p>
                <p className="text-2xl font-bold text-green-600">{totalSummary.remaining.toLocaleString()} {currencySymbol}</p>
            </div>
        </div>
      </Card>
      
      <Card title="تفاصيل التقرير">
         <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50 border-b-2 border-gray-200">
              <tr>
                <th className="p-3 text-sm font-semibold tracking-wide">الاسم</th>
                <th className="p-3 text-sm font-semibold tracking-wide">المبلغ المخصص</th>
                <th className="p-3 text-sm font-semibold tracking-wide">المبلغ المصروف</th>
                <th className="p-3 text-sm font-semibold tracking-wide">المتبقي</th>
                <th className="p-3 text-sm font-semibold tracking-wide">عدد المصروفات</th>
              </tr>
            </thead>
            <tbody>
              {reportData.map(row => (
                  <tr key={row.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="p-3 text-sm text-gray-700">{row.name}</td>
                    <td className="p-3 text-sm text-gray-700">{row.allocatedAmount.toLocaleString()} {currencySymbol}</td>
                    <td className="p-3 text-sm text-red-600">{row.totalSpent.toLocaleString()} {currencySymbol}</td>
                    <td className="p-3 text-sm font-bold text-green-600">{row.remaining.toLocaleString()} {currencySymbol}</td>
                    <td className="p-3 text-sm text-gray-700">{row.expenseCount}</td>
                  </tr>
              ))}
               {reportData.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">
                    لا توجد بيانات لعرضها.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Reports;
