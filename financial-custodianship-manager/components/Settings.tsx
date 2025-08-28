
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { CURRENCY_SYMBOLS } from '../constants';
import { Settings as SettingsType } from '../types';
import Card from './ui/Card';

const Settings: React.FC = () => {
    const { settings, updateSettings, getActiveOrganization } = useAppContext();
    const activeOrganization = getActiveOrganization();

    const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        updateSettings({ currency: e.target.value as SettingsType['currency'] });
    };

    if (!activeOrganization) {
        return <div>Error: No active organization.</div>;
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">الإعدادات</h2>
            <Card title={`إعدادات جهة العمل: ${activeOrganization.name}`}>
                <div className="space-y-4 p-4">
                    <div>
                        <label htmlFor="currency" className="block text-lg font-medium text-gray-700 mb-2">
                            العملة
                        </label>
                        <select 
                            id="currency" 
                            value={settings.currency} 
                            onChange={handleCurrencyChange}
                            className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                        >
                            {Object.entries(CURRENCY_SYMBOLS).map(([code, symbol]) => (
                                <option key={code} value={code}>
                                    {code} ({symbol})
                                </option>
                            ))}
                        </select>
                         <p className="mt-2 text-sm text-gray-500">
                           سيتم تطبيق العملة على جميع المبالغ المالية داخل جهة العمل هذه.
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default Settings;
