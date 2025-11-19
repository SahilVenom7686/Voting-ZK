import React from 'react';
import { ElectionStatus } from '../types';

interface StatusCardProps {
    status: ElectionStatus;
}

const getStatusColor = (status: ElectionStatus) => {
    switch (status) {
        case ElectionStatus.COMMIT:
        case ElectionStatus.REVEAL:
            return 'bg-green-500';
        case ElectionStatus.ENDED:
            return 'bg-blue-500';
        case ElectionStatus.NOT_STARTED:
        default:
            return 'bg-gray-500';
    }
}

export const StatusCard: React.FC<StatusCardProps> = ({ status }) => {
    return (
        <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-2xl p-6 flex justify-between items-center shadow-md dark:shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Election Status</h2>
            <div className="flex items-center gap-3">
                <div className={`relative flex h-3 w-3`}>
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${getStatusColor(status)} opacity-75`}></span>
                    <span className={`relative inline-flex rounded-full h-3 w-3 ${getStatusColor(status)}`}></span>
                </div>
                <p className="text-lg font-medium text-gray-900 dark:text-white">{status}</p>
            </div>
        </div>
    );
};