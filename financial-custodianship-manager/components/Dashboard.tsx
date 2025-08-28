import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { CURRENCY_SYMBOLS, LOW_BALANCE_THRESHOLD } from '../constants';
import Card from './ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Individual, Expense } from '../types';

const Dashboard: React.FC = () => {
  const { individuals, expenses, settings } = useAppContext();
  const currencySymbol = CURRENCY_SYMBOLS[settings.currency];

  const totalAllocated = individuals.reduce((sum, ind) => sum + ind.allocatedAmount, 0);
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalRemaining = totalAllocated - totalSpent;

  const getIndividualExpenses = (individualId: string) => {
    return expenses.filter(e => e.individualId === individualId).reduce((sum, e) => sum + e.amount, 0);
  };

  const lowBalanceIndividuals = useMemo(() => {
    return individuals
      .map(individual => {
        const spent = getIndividualExpenses(individual.id);
        const remaining = individual.allocatedAmount - spent;
        // Avoid division by zero and ensure allocated amount is positive
        const remainingPercentage = individual.allocatedAmount > 0
          ? remaining / individual.allocatedAmount
          : 0;
        
        return {
          ...individual,
          remaining,
          remainingPercentage,
        };
      })
      .filter(ind => ind.allocatedAmount > 0 && ind.remainingPercentage < LOW_BALANCE_THRESHOLD);
  }, [individuals, expenses]);

  const individualSpendingData = individuals.map(ind => ({
    name: ind.name,
    'المبلغ المخصص': ind.allocatedAmount,
    'المبلغ المصروف': getIndividualExpenses(ind.id),
  }));

  const mostFrequentExpenseDesc = expenses.length > 0 ? [...expenses]
    .reduce((acc, exp) => {
        acc[exp.description] = (acc[exp.description] || 0) + 1;
        return acc;
    }, {} as Record<string, number>)
    : {};
  
  const mostFrequentExpense = Object.keys(mostFrequentExpenseDesc).length > 0 ? Object.entries(mostFrequentExpenseDesc).sort((a, b) => b[1] - a[1])[0][0] : 'لا يوجد';
    
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-gray-800">لوحة التحكم</h2>

      {lowBalanceIndividuals.length > 0 && (
        <Card title="⚠️ تنبيه: رصيد منخفض" className="bg-yellow-50 border-yellow-400 border">
          <p className="text-yellow-800 mb-4">
            الرصيد المتبقي للأفراد التاليين أقل من {LOW_BALANCE_THRESHOLD * 100}% من المبلغ المخصص لهم:
          </p>
          <ul className="space-y-3">
            {lowBalanceIndividuals.map(ind => (
              <li key={ind.id} className="flex justify-between items-center text-sm p-2 rounded-md bg-yellow-100">
                <span className="font-bold text-gray-800">{ind.name}</span>
                <div className="text-left">
                  <span className="font-semibold text-red-600">{ind.remaining.toLocaleString()} {currencySymbol}</span>
                  <span className="text-gray-600 ms-2 text-xs">({(ind.remainingPercentage * 100).toFixed(1)}% متبقي)</span>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="عدد الأفراد" value={individuals.length.toString()} />
        <StatCard title="إجمالي المصروفات" value={`${totalSpent.toLocaleString()} ${currencySymbol}`} />
        <StatCard title="المبالغ المتبقية" value={`${totalRemaining.toLocaleString()} ${currencySymbol}`} />
        <StatCard title="أكثر بند إنفاق" value={mostFrequentExpense} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="توزيع العهد على الأفراد">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={individualSpendingData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value: number) => `${value.toLocaleString()} ${currencySymbol}`} />
              <Legend />
              <Bar dataKey="المبلغ المخصص" fill="#8884d8" name="المبلغ المخصص" />
              <Bar dataKey="المبلغ المصروف" fill="#82ca9d" name="المبلغ المصروف" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="نسبة المصروفات لكل فرد">
            <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                <Pie
                    data={individualSpendingData.filter(d => d['المبلغ المصروف'] > 0)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="المبلغ المصروف"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                    {individualSpendingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${value.toLocaleString()} ${currencySymbol}`} />
                </PieChart>
            </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string }> = ({ title, value }) => (
  <div className="bg-white p-6 rounded-lg shadow-md">
    <h4 className="text-gray-500 font-medium">{title}</h4>
    <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
  </div>
);


export default Dashboard;