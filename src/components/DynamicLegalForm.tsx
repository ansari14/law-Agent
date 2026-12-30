'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import LegalNoticeGenerator from './LegalNoticeGenerator';

interface FormField {
  name: string;
  label: string;
  type: string;
  required: boolean;
  options?: { value: string; label: string; }[];
  multiple?: boolean;
  accept?: string;
  helpText?: string;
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
          { name: 'senderName', label: 'Your Name/Organization', type: 'text', required: true, helpText: 'Enter your full name or organization name as it should appear on the notice' },
          { name: 'senderAddress', label: 'Your Address', type: 'textarea', required: true, helpText: 'Enter your complete address including city, state and PIN code' },
          { name: 'senderEmail', label: 'Your Email', type: 'email', required: true, helpText: 'We\'ll send a copy of the notice to this email' },
          { name: 'senderPhone', label: 'Your Phone', type: 'tel', required: true, helpText: 'Enter a valid contact number' }
        ]
      },
      {
        title: 'Cheque Details',
        fields: [
          { name: 'chequeNumber', label: 'Cheque Number', type: 'text', required: true, helpText: 'Enter the cheque number as printed on the cheque' },
          { name: 'chequeDate', label: 'Cheque Date', type: 'date', required: true, helpText: 'The date written on the cheque' },
          { name: 'chequeAmount', label: 'Cheque Amount (₹)', type: 'number', required: true, helpText: 'Enter the amount in rupees' },
          { name: 'bankName', label: 'Bank Name', type: 'text', required: true, helpText: 'Name of the bank that issued the cheque' },
          { name: 'branchDetails', label: 'Branch Details', type: 'text', required: true, helpText: 'Branch name and/or IFSC code' }
        ]
      },
      {
        title: 'Drawer Details',
        fields: [
          { name: 'drawerName', label: 'Drawer Name', type: 'text', required: true, helpText: 'Name of the person who issued the cheque' },
          { name: 'drawerAddress', label: 'Drawer Address', type: 'textarea', required: true, helpText: 'Complete address of the drawer for serving the notice' },
          { name: 'bounceDate', label: 'Date of Bounce', type: 'date', required: true, helpText: 'Date when the cheque was returned/dishonored' },
          { name: 'bounceReason', label: 'Reason for Bounce', type: 'select', required: true, helpText: 'Select the reason provided by the bank',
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
          { name: 'transactionPurpose', label: 'Purpose of Transaction', type: 'textarea', required: true, helpText: 'Brief description of why the cheque was issued to you' },
          { name: 'attachments', label: 'Upload Supporting Documents', type: 'file', multiple: true, required: false, helpText: 'Upload cheque copy, bounce memo, etc.' },
          { name: 'signature', label: 'Upload Digital Signature', type: 'file', accept: 'image/*', required: true, helpText: 'Upload a clear image of your signature' },
          { name: 'noticeDelivery', label: 'Notice Delivery Method', type: 'select', required: true, helpText: 'Choose how you want to send the notice',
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
          { name: 'employeeName', label: 'Your Name', type: 'text', required: true, helpText: 'Enter your full name as per employment records' },
          { name: 'employeeId', label: 'Employee ID', type: 'text', required: true, helpText: 'Your employee identification number' },
          { name: 'designation', label: 'Designation', type: 'text', required: true, helpText: 'Your job title or role at the company' },
          { name: 'department', label: 'Department', type: 'text', required: true, helpText: 'Department you worked in' }
        ]
      },
      {
        title: 'Employment Details',
        fields: [
          { name: 'joiningDate', label: 'Date of Joining', type: 'date', required: true, helpText: 'When did you start working at the company' },
          { name: 'lastWorkingDate', label: 'Last Working Date', type: 'date', required: false, helpText: 'If you\'ve left the company, enter your last working date' },
          { name: 'monthlySalary', label: 'Monthly Salary (₹)', type: 'number', required: true, helpText: 'Your monthly gross salary amount' },
          { name: 'unpaidMonths', label: 'Unpaid Months', type: 'text', required: true, helpText: 'List the months for which salary is pending (e.g., "Jan 2023, Feb 2023")' }
        ]
      },
      {
        title: 'Employer Details',
        fields: [
          { name: 'companyName', label: 'Company Name', type: 'text', required: true, helpText: 'Official registered name of the company' },
          { name: 'companyAddress', label: 'Company Address', type: 'textarea', required: true, helpText: 'Official registered address of the company' },
          { name: 'hrEmail', label: 'HR Email', type: 'email', required: true, helpText: 'Email address of HR department or concerned person' },
          { name: 'employerGstin', label: 'Company GSTIN', type: 'text', required: false, helpText: 'GST Identification Number of the company (if applicable)' }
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
  const [activeStep, setActiveStep] = useState(0);
  const [expandedSections, setExpandedSections] = useState<number[]>([0]);
  const [formProgress, setFormProgress] = useState<{[key: string]: boolean}>({});
  const [noticeData, setNoticeData] = useState<any>(null);
  const [showNotice, setShowNotice] = useState(false);

  const config = FORM_CONFIGS[noticeType];

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    trigger
  } = useForm();

  const formValues = watch();

  // Only some notice types have a form so far; keep this after all hooks
  if (!config) {
    return (
      <p className="text-gray-700">
        A form for this notice type is not available yet. You can continue asking your question in the chat.
      </p>
    );
  }

  const onSubmitForm = async (data: any) => {
    // Combine form data with files
    const formData = new FormData();
    formData.append('noticeType', String(noticeType));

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

    // Save form data for notice generation
    setNoticeData(data);

    // Notice ko database mein save karo; save fail ho to bhi preview dikhao
    try {
      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noticeType, data }),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
    } catch (error) {
      console.error('Notice save failed:', error);
      alert('Notice database mein save nahi hua. Preview phir bhi khulega.');
    }

    // Call the onSubmit prop (if needed for other functionality)
    await onSubmit(formData);

    // Show the generated notice
    setShowNotice(true);
  };

  const handleFileChange = (fieldName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => ({
        ...prev,
        [fieldName]: e.target.files
      }));

      // Mark this field as complete in progress tracking
      updateProgress(fieldName, true);
    }
  };

  const updateProgress = (fieldName: string, isValid: boolean) => {
    setFormProgress(prev => ({
      ...prev,
      [fieldName]: isValid
    }));
  };

  const toggleSection = (sectionIndex: number) => {
    setExpandedSections(prev => {
      if (prev.includes(sectionIndex)) {
        return prev.filter(i => i !== sectionIndex);
      } else {
        return [...prev, sectionIndex];
      }
    });
  };

  const handleNext = async () => {
    const currentSectionFields = config.sections[activeStep].fields.map(field => field.name);
    const isValid = await trigger(currentSectionFields);

    if (isValid) {
      setActiveStep(prev => Math.min(prev + 1, config.sections.length - 1));

      // Auto-expand the next section
      if (!expandedSections.includes(activeStep + 1)) {
        setExpandedSections(prev => [...prev, activeStep + 1]);
      }

      // Scroll to the next section
      setTimeout(() => {
        document.getElementById(`section-${activeStep + 1}`)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handlePrev = () => {
    setActiveStep(prev => Math.max(prev - 1, 0));

    // Scroll to the previous section
    setTimeout(() => {
      document.getElementById(`section-${activeStep - 1}`)?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Calculate progress percentage
  const calculateProgress = () => {
    const totalRequiredFields = config.sections.flatMap(section =>
      section.fields.filter(field => field.required)
    ).length;

    const completedFields = Object.values(formProgress).filter(Boolean).length;
    return Math.round((completedFields / totalRequiredFields) * 100);
  };

  return (
    <>
      {!showNotice ? (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-3">{config.title}</h2>

          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex justify-between mb-1 text-xs text-gray-600">
              <span>Form Completion</span>
              <span>{calculateProgress()}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${calculateProgress()}%` }}
              ></div>
            </div>
          </div>

          {/* Step indicator */}
          <div className="flex items-center mb-8 overflow-x-auto pb-2">
            {config.sections.map((section, index) => (
              <div key={index} className="flex items-center">
                <button
                  onClick={() => setActiveStep(index)}
                  className={`flex items-center justify-center w-8 h-8 rounded-full font-medium text-sm transition-colors duration-200
                  ${activeStep === index
                    ? 'bg-blue-600 text-white'
                    : Object.keys(formValues).some(key => config.sections[index].fields.some(field => field.name === key && formValues[key]))
                      ? 'bg-green-100 text-green-800 border border-green-500'
                      : 'bg-gray-200 text-gray-600'}`}
                >
                  {index + 1}
                </button>
                {index < config.sections.length - 1 && (
                  <div className={`w-10 h-1 ${index < activeStep ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
            {config.sections.map((section, sectionIndex) => (
              <div
                key={sectionIndex}
                id={`section-${sectionIndex}`}
                className={`border rounded-lg transition-all duration-300 ${
                  expandedSections.includes(sectionIndex) ? 'border-blue-400' : 'border-gray-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection(sectionIndex)}
                  className={`flex justify-between items-center w-full px-6 py-4 text-left ${
                    expandedSections.includes(sectionIndex)
                      ? 'bg-blue-50 text-blue-800 rounded-t-lg'
                      : 'bg-gray-50 rounded-lg'
                  }`}
                >
                  <div className="flex items-center">
                    <span className={`inline-flex items-center justify-center w-6 h-6 mr-3 rounded-full text-sm ${
                      activeStep === sectionIndex ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                    }`}>{sectionIndex + 1}</span>
                    <h3 className="text-lg font-medium">{section.title}</h3>
                  </div>
                  <svg
                    className={`w-5 h-5 transition-transform duration-200 ${
                      expandedSections.includes(sectionIndex) ? 'transform rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </button>

                {expandedSections.includes(sectionIndex) && (
                  <div className="p-6 bg-white rounded-b-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {section.fields.map((field, fieldIndex) => (
                        <div
                          key={fieldIndex}
                          className={`${field.type === 'textarea' ? 'md:col-span-2' : ''} transition-all duration-200`}
                        >
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {field.label}
                            {field.required && <span className="text-red-500 ml-1">*</span>}
                          </label>

                          <div className="relative">
                            {field.type === 'select' ? (
                              <div className="relative">
                                <select
                                  {...register(field.name, {
                                    required: field.required,
                                    onChange: (e) => updateProgress(field.name, e.target.value !== '')
                                  })}
                                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white appearance-none pr-10 ${
                                    errors[field.name] ? 'border-red-500' : 'border-gray-300'
                                  }`}
                                >
                                  <option value="">Select an option</option>
                                  {field.options?.map((option, optionIndex) => (
                                    <option key={optionIndex} value={option.value}>
                                      {option.label}
                                    </option>
                                  ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                                  </svg>
                                </div>
                              </div>
                            ) : field.type === 'textarea' ? (
                              <textarea
                                {...register(field.name, {
                                  required: field.required,
                                  onChange: (e) => updateProgress(field.name, e.target.value !== '')
                                })}
                                rows={3}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none ${
                                  errors[field.name] ? 'border-red-500' : 'border-gray-300'
                                }`}
                              />
                            ) : field.type === 'file' ? (
                              <div className="relative">
                                <input
                                  type="file"
                                  onChange={(e) => {
                                    handleFileChange(field.name, e);
                                  }}
                                  multiple={field.multiple}
                                  accept={field.accept}
                                  className={`block w-full text-sm text-slate-500 file:mr-3 file:px-4 file:py-2 file:text-sm
                                    file:rounded-md file:border-0 file:font-semibold file:bg-blue-50 file:text-blue-700
                                    hover:file:bg-blue-100 ${
                                    errors[field.name] ? 'border-red-500' : 'border-gray-300'
                                  }`}
                                />
                                {files[field.name] && (
                                  <div className="mt-1 text-xs text-green-600">
                                    {field.multiple && files[field.name]?.length ? `${files[field.name]?.length} files selected` : 'File selected'}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="relative">
                                <input
                                  type={field.type}
                                  {...register(field.name, {
                                    required: field.required,
                                    onChange: (e) => updateProgress(field.name, e.target.value !== '')
                                  })}
                                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errors[field.name] ? 'border-red-500' : 'border-gray-300'
                                  }`}
                                />
                                {field.name === 'chequeAmount' && (
                                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <span className="text-gray-500">₹</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {errors[field.name] && (
                            <p className="mt-1 text-sm text-red-600">This field is required</p>
                          )}

                          {field.helpText && (
                            <p className="mt-1 text-xs text-gray-500">{field.helpText}</p>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 flex justify-between">
                      <button
                        type="button"
                        onClick={handlePrev}
                        disabled={activeStep === 0}
                        className={`px-4 py-2 border border-gray-300 rounded-lg text-gray-700 ${
                          activeStep === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'
                        }`}
                      >
                        Previous
                      </button>

                      {activeStep < config.sections.length - 1 ? (
                        <button
                          type="button"
                          onClick={handleNext}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Next
                        </button>
                      ) : (
                        <div className="flex space-x-4">
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
                            </svg>
                            Preview
                          </button>
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`px-6 py-2 rounded-lg text-white font-medium flex items-center ${
                              isSubmitting
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                          >
                            {isSubmitting ? (
                              <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Generating Notice...
                              </>
                            ) : (
                              <>
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                Generate Notice
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">Generated Legal Notice</h2>
            <button
              onClick={() => setShowNotice(false)}
              className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg flex items-center"
            >
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
              </svg>
              Back to Form
            </button>
          </div>

          <LegalNoticeGenerator noticeData={noticeData} noticeType={String(noticeType)} />

          <div className="flex justify-center mt-10">
            <button
              onClick={() => setShowNotice(false)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 mr-4"
            >
              Edit Notice
            </button>
          </div>
        </div>
      )}
    </>
  );
}