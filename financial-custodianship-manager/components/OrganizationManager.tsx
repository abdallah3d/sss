
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

const OrganizationManager: React.FC = () => {
    const { organizations, addOrganization, switchOrganization } = useAppContext();
    const [newOrgName, setNewOrgName] = useState('');

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (newOrgName.trim()) {
            addOrganization(newOrgName.trim());
            setNewOrgName('');
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 font-sans">
            <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-xl text-center">
                <div>
                    <h1 className="text-3xl font-bold text-teal-700">مرحباً بك في مدير العُهد</h1>
                    <p className="mt-2 text-gray-600">للبدء، قم باختيار جهة عمل حالية أو إنشاء واحدة جديدة.</p>
                </div>

                {organizations.length > 0 && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold text-gray-800">اختر جهة عمل</h2>
                        <div className="space-y-2">
                            {organizations.map(org => (
                                <button
                                    key={org.id}
                                    onClick={() => switchOrganization(org.id)}
                                    className="w-full px-4 py-3 text-lg font-medium text-white bg-teal-600 rounded-lg shadow hover:bg-teal-700 transition"
                                >
                                    {org.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                
                <div className="border-t pt-6 mt-6">
                    <h2 className="text-xl font-semibold text-gray-800">أو أنشئ جهة عمل جديدة</h2>
                    <form onSubmit={handleCreate} className="mt-4 space-y-4">
                        <div>
                            <label htmlFor="orgName" className="sr-only">اسم الجهة</label>
                            <input
                                type="text"
                                id="orgName"
                                value={newOrgName}
                                onChange={e => setNewOrgName(e.target.value)}
                                placeholder="مثال: فريق التسويق، مشروع X"
                                required
                                className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 text-center"
                            />
                        </div>
                        <button type="submit" className="w-full px-4 py-3 text-lg font-medium text-teal-700 bg-teal-100 rounded-lg shadow hover:bg-teal-200 transition">
                            إنشاء
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default OrganizationManager;
