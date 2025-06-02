'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';

interface FormField {
  name: string;
  label: string;
  type: string;
  required: boolean;
  options?: { value: string; label: string; }[];
  multiple?: boolean;
  accept?: string;
}

interface FormSection {
  title: string;
  fields: FormField[];
}

interface FormConfig {
  title: string;
  sections: FormSection[];
}

// Form configurations for different notice types
const FORM_CONFIGS: { [key: string]: FormConfig } = {
  'cheque_bounce': {
    title: 'Cheque Bounce Notice Form',
    sections: [
      {
        title: 'Sender Details',
        fields: [
          { name: 'senderName', label: 'Your Name/Organization', type: 'text', required: true },
          { name: 'senderAddress', label: 'Your Address', type: 'textarea', required: true },
          { name: 'senderEmail', label: 'Your Email', type: 'email', required: true },
          { name: 'senderPhone', label: 'Your Phone', type: 'tel', required: true }
        ]
      },
      {
        title: 'Cheque Details',
        fields: [
          { name: 'chequeNumber', label: 'Cheque Number', type: 'text', required: true },
          { name: 'chequeDate', label: 'Cheque Date', type: 'date', required: true },
          { name: 'chequeAmount', label: 'Cheque Amount (₹)', type: 'number', required: true },
          { name: 'bankName', label: 'Bank Name', type: 'text', required: true },
          { name: 'branchDetails', label: 'Branch Details', type: 'text', required: true }
        ]
      },
      {
        title: 'Drawer Details',
        fields: [
          { name: 'drawerName', label: 'Drawer Name', type: 'text', required: true },
          { name: 'drawerAddress', label: 'Drawer Address', type: 'textarea', required: true },
          { name: 'bounceDate', label: 'Date of Bounce', type: 'date', required: true },
          { name: 'bounceReason', label: 'Reason for Bounce', type: 'select', required: true,
            options: [
              { value: 'insufficient_funds', label: 'Insufficient Funds' },
              { value: 'account_closed', label: 'Account Closed' },
              { value: 'payment_stopped', label: 'Payment Stopped' },
              { value: 'signature_mismatch', label: 'Signature Mismatch' }
            ]
          }
        ]
      },
      {
        title: 'Additional Details',
        fields: [
          { name: 'transactionPurpose', label: 'Purpose of Transaction', type: 'textarea', required: true },
          { name: 'attachments', label: 'Upload Supporting Documents', type: 'file', multiple: true, required: false },
          { name: 'signature', label: 'Upload Digital Signature', type: 'file', accept: 'image/*', required: true },
          { name: 'noticeDelivery', label: 'Notice Delivery Method', type: 'select', required: true,
            options: [
              { value: 'registered_post', label: 'Registered Post with Acknowledgment' },
              { value: 'speed_post', label: 'Speed Post' },
              { value: 'courier', label: 'Courier' },
              { value: 'email', label: 'Email' }
            ]
          }
        ]
      }
    ]
  },
  'salary_recovery': {
    title: 'Salary Recovery Notice Form',
    sections: [
      {
        title: 'Employee Details',
        fields: [
          { name: 'employeeName', label: 'Your Name', type: 'text', required: true },
          { name: 'employeeId', label: 'Employee ID', type: 'text', required: true },
          { name: 'designation', label: 'Designation', type: 'text', required: true },
          { name: 'department', label: 'Department', type: 'text', required: true }
        ]
      },
      {
        title: 'Employment Details',
        fields: [
          { name: 'joiningDate', label: 'Date of Joining', type: 'date', required: true },
          { name: 'lastWorkingDate', label: 'Last Working Date', type: 'date', required: false },
          { name: 'monthlySalary', label: 'Monthly Salary (₹)', type: 'number', required: true },
          { name: 'unpaidMonths', label: 'Unpaid Months', type: 'text', required: true }
        ]
      },
      {
        title: 'Employer Details',
        fields: [
          { name: 'companyName', label: 'Company Name', type: 'text', required: true },
          { name: 'companyAddress', label: 'Company Address', type: 'textarea', required: true },
          { name: 'hrEmail', label: 'HR Email', type: 'email', required: true },
          { name: 'employerGstin', label: 'Company GSTIN', type: 'text', required: false }
        ]
      }
    ]
  }
};

interface DynamicLegalFormProps {
  noticeType: keyof typeof FORM_CONFIGS;
  onSubmit: (data: any) => void;
  isSubmitting?: boolean;
}

export default function DynamicLegalForm({ noticeType, onSubmit, isSubmitting = false }: DynamicLegalFormProps) {
  const [files, setFiles] = useState<{ [key: string]: FileList | null }>({});
  const config = FORM_CONFIGS[noticeType];
  
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const onSubmitForm = async (data: any) => {
    // Combine form data with files
    const formData = new FormData();
    
    // Add form fields
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value as string);
    });

    // Add files
    Object.entries(files).forEach(([key, fileList]) => {
      if (fileList) {
        Array.from(fileList).forEach(file => {
          formData.append(key, file);
        });
      }
    });

    onSubmit(formData);
  };

  const handleFileChange = (fieldName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => ({
        ...prev,
        [fieldName]: e.target.files
      }));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">{config.title}</h2>
      
      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-8">
        {config.sections.map((section, sectionIndex) => (
          <div key={sectionIndex} className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-700 mb-4">{section.title}</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {section.fields.map((field, fieldIndex) => (
                <div key={fieldIndex} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label}
                    {field.required && <span className="text-red-500">*</span>}
                  </label>
                  
                  {field.type === 'select' ? (
                    <select
                      {...register(field.name, { required: field.required })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select an option</option>
                      {field.options?.map((option, optionIndex) => (
                        <option key={optionIndex} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      {...register(field.name, { required: field.required })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : field.type === 'file' ? (
                    <input
                      type="file"
                      onChange={(e) => handleFileChange(field.name, e)}
                      multiple={field.multiple}
                      accept={field.accept}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : (
                    <input
                      type={field.type}
                      {...register(field.name, { required: field.required })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  )}
                  
                  {errors[field.name] && (
                    <p className="mt-1 text-sm text-red-600">This field is required</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Preview
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-2 rounded-lg text-white font-medium ${
              isSubmitting
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isSubmitting ? 'Generating Notice...' : 'Generate Notice'}
          </button>
        </div>
      </form>
    </div>
  );
} 