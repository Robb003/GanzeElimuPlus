
import React from 'react';

const AdminStatCard = ({
  title,
  value,
  description,
  icon,
  color = 'green',
}) => {
  const colorStyles = {
    green: {
      background: 'bg-green-100',
      text: 'text-green-700',
      border: 'border-green-200',
    },
    blue: {
      background: 'bg-blue-100',
      text: 'text-blue-700',
      border: 'border-blue-200',
    },
    yellow: {
      background: 'bg-yellow-100',
      text: 'text-yellow-700',
      border: 'border-yellow-200',
    },
    red: {
      background: 'bg-red-100',
      text: 'text-red-700',
      border: 'border-red-200',
    },
    purple: {
      background: 'bg-purple-100',
      text: 'text-purple-700',
      border: 'border-purple-200',
    },
  };

  const selectedColor = colorStyles[color] || colorStyles.green;

  return (
    <div
      className={`rounded-xl border bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md ${selectedColor.border}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-2 break-words text-3xl font-bold text-gray-900">
            {value ?? 0}
          </h3>
        </div>

        <div
          className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${selectedColor.background} ${selectedColor.text}`}
        >
          <span className="text-2xl" aria-hidden="true">
            {icon}
          </span>
        </div>
      </div>

      {description && (
        <p className="mt-4 text-sm text-gray-500">
          {description}
        </p>
      )}
    </div>
  );
};

export default AdminStatCard;
