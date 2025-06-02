'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';

interface ChequeBounceFormData {
  senderName: string;
  senderAddress: string;
  issuerName: string;
  issuerAddress: string;
  chequeDetails: string;
  chequeAmount: string;
  returnDate: string;
  bounceReason: string;
  priorNotice: string;
  interestDemand: string;
  stateJurisdiction: string;
  additionalDetails: string;
}

export default function ChequeBounceForm({ onSubmit }: { onSubmit: (data: ChequeBounceFormData) => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChequeBounceFormData>();

  const onSubmitForm = async (data: ChequeBounceFormData) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Cheque Bounce Notice Details</h2>
      
      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
        {/* Sender Details Section */}
        <div className="bg-gray-50 p-4 rounded-lg space-y-4">
          <h3 className="text-lg font-medium text-gray-700 mb-3">Sender Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your Name/Organization*
              </label>
              <input
                {...register("senderName", { required: "Name is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., ABC Enterprises"
              />
              {errors.senderName && (
                <p className="mt-1 text-sm text-red-600">{errors.senderName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your Address*
              </label>
              <input
                {...register("senderAddress", { required: "Address is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Complete postal address"
              />
              {errors.senderAddress && (
                <p className="mt-1 text-sm text-red-600">{errors.senderAddress.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Cheque Issuer Details Section */}
        <div className="bg-gray-50 p-4 rounded-lg space-y-4">
          <h3 className="text-lg font-medium text-gray-700 mb-3">Cheque Issuer Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Issuer Name*
              </label>
              <input
                {...register("issuerName", { required: "Issuer name is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Name of the person who issued the cheque"
              />
              {errors.issuerName && (
                <p className="mt-1 text-sm text-red-600">{errors.issuerName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Issuer Address*
              </label>
              <input
                {...register("issuerAddress", { required: "Issuer address is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Complete postal address of the issuer"
              />
              {errors.issuerAddress && (
                <p className="mt-1 text-sm text-red-600">{errors.issuerAddress.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Cheque Details Section */}
        <div className="bg-gray-50 p-4 rounded-lg space-y-4">
          <h3 className="text-lg font-medium text-gray-700 mb-3">Cheque Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cheque Details*
              </label>
              <input
                {...register("chequeDetails", { required: "Cheque details are required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Cheque No., Bank Name, Issue Date"
              />
              {errors.chequeDetails && (
                <p className="mt-1 text-sm text-red-600">{errors.chequeDetails.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cheque Amount*
              </label>
              <input
                {...register("chequeAmount", { required: "Amount is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Amount in Rs."
              />
              {errors.chequeAmount && (
                <p className="mt-1 text-sm text-red-600">{errors.chequeAmount.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Return Date*
              </label>
              <input
                type="date"
                {...register("returnDate", { required: "Return date is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.returnDate && (
                <p className="mt-1 text-sm text-red-600">{errors.returnDate.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason for Bounce*
              </label>
              <select
                {...register("bounceReason", { required: "Reason is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select reason</option>
                <option value="insufficient_funds">Insufficient Funds</option>
                <option value="account_closed">Account Closed</option>
                <option value="payment_stopped">Payment Stopped</option>
                <option value="signature_mismatch">Signature Mismatch</option>
                <option value="other">Other</option>
              </select>
              {errors.bounceReason && (
                <p className="mt-1 text-sm text-red-600">{errors.bounceReason.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Additional Details Section */}
        <div className="bg-gray-50 p-4 rounded-lg space-y-4">
          <h3 className="text-lg font-medium text-gray-700 mb-3">Additional Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prior Notice Status
              </label>
              <select
                {...register("priorNotice")}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="no_notice">No Prior Notice Sent</option>
                <option value="notice_sent">Notice Already Sent</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Interest Demand
              </label>
              <input
                {...register("interestDemand")}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Interest at 18% per annum"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                State Jurisdiction*
              </label>
              <select
                {...register("stateJurisdiction", { required: "State is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select state</option>
                <option value="maharashtra">Maharashtra</option>
                <option value="delhi">Delhi</option>
                <option value="karnataka">Karnataka</option>
                {/* Add more states */}
              </select>
              {errors.stateJurisdiction && (
                <p className="mt-1 text-sm text-red-600">{errors.stateJurisdiction.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Additional Details
            </label>
            <textarea
              {...register("additionalDetails")}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={4}
              placeholder="Any additional details about the transaction or circumstances"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-3 rounded-lg text-white font-medium transition-all duration-200 ${
              isSubmitting
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isSubmitting ? 'Generating Notice...' : 'Generate Legal Notice'}
          </button>
        </div>
      </form>
    </div>
  );
} 