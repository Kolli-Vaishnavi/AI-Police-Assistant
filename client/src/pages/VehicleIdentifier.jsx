import React, { useState } from 'react';
import { Upload, Car, Loader, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { vehicleAPI } from '../services/api';

const VehicleIdentifier = () => {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchNumber, setSearchNumber] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleIdentify = async () => {
    if (!image) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('image', image);

    try {
      const response = await vehicleAPI.identify(formData);
      setResult(response.data);
    } catch (error) {
      alert('Error identifying vehicle: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchByNumber = async () => {
    if (!searchNumber.trim()) return;

    setSearchLoading(true);
    try {
      const response = await vehicleAPI.searchByNumber(searchNumber.trim().toUpperCase());
      setResult(response.data);
      setImage(null);
      setPreview('');
    } catch (error) {
      alert('Error searching vehicle: ' + error.message);
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-4">Vehicle Number Plate Identifier</h1>
        <p className="text-gray-600">Upload vehicle image for OCR or search by number plate</p>
      </motion.div>

      {/* Search by Number Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card mb-8"
      >
        <h2 className="text-2xl font-bold mb-4">Search by Number Plate</h2>
        <div className="flex gap-4">
          <input
            type="text"
            value={searchNumber}
            onChange={(e) => setSearchNumber(e.target.value.toUpperCase())}
            onKeyPress={(e) => e.key === 'Enter' && handleSearchByNumber()}
            placeholder="Enter number plate (e.g., DL01AB1234)"
            className="input-field flex-1"
            maxLength="15"
          />
          <button
            onClick={handleSearchByNumber}
            disabled={!searchNumber.trim() || searchLoading}
            className="btn-primary px-8"
          >
            {searchLoading ? (
              <span className="flex items-center">
                <Loader className="animate-spin mr-2" />
                Searching...
              </span>
            ) : (
              <span className="flex items-center">
                <Car className="mr-2" />
                Search
              </span>
            )}
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Try: DL01AB1234, MH02CD5678, KA03EF9012, or TN04GH3456 (Stolen)
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <h2 className="text-2xl font-bold mb-6">Upload Vehicle Image</h2>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors duration-200">
            <input
              type="file"
              id="image-upload"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            <label htmlFor="image-upload" className="cursor-pointer">
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
              ) : (
                <>
                  <Upload className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg font-medium mb-2">Click to upload vehicle image</p>
                  <p className="text-sm text-gray-500">JPG, PNG, or WEBP</p>
                </>
              )}
            </label>
          </div>

          <button
            onClick={handleIdentify}
            disabled={!image || loading}
            className="btn-primary w-full mt-6"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <Loader className="animate-spin mr-2" />
                Identifying...
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <Car className="mr-2" />
                Identify Number Plate
              </span>
            )}
          </button>
        </motion.div>

        {/* Results Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <h2 className="text-2xl font-bold mb-6">Vehicle Information</h2>

          {result ? (
            <div className="space-y-4">
              {/* Display uploaded image if available */}
              {preview && (
                <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-700 mb-3">Uploaded Vehicle Image</p>
                  <img 
                    src={preview} 
                    alt="Vehicle" 
                    className="w-full h-auto rounded-lg shadow-md object-contain max-h-64 mx-auto"
                  />
                </div>
              )}

              <div className="bg-blue-50 border-2 border-blue-500 rounded-lg p-6 text-center">
                <p className="text-sm text-blue-700 font-medium mb-2">Number Plate</p>
                <p className="text-4xl font-bold text-blue-900">{result.numberPlate}</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                <div className="flex justify-between border-b pb-3">
                  <span className="font-medium text-gray-700">Owner Name:</span>
                  <span className="text-gray-900">{result.vehicleInfo.owner}</span>
                </div>
                <div className="flex justify-between border-b pb-3">
                  <span className="font-medium text-gray-700">Address:</span>
                  <span className="text-gray-900">{result.vehicleInfo.address}</span>
                </div>
                <div className="flex justify-between border-b pb-3">
                  <span className="font-medium text-gray-700">Phone:</span>
                  <span className="text-gray-900">{result.vehicleInfo.phone}</span>
                </div>
                {result.vehicleInfo.make && result.vehicleInfo.make !== 'Unknown' && (
                  <div className="flex justify-between border-b pb-3">
                    <span className="font-medium text-gray-700">Make:</span>
                    <span className="text-gray-900">{result.vehicleInfo.make}</span>
                  </div>
                )}
                {result.vehicleInfo.model && result.vehicleInfo.model !== 'Unknown' && (
                  <div className="flex justify-between border-b pb-3">
                    <span className="font-medium text-gray-700">Model:</span>
                    <span className="text-gray-900">{result.vehicleInfo.model}</span>
                  </div>
                )}
                {result.vehicleInfo.color && result.vehicleInfo.color !== 'Unknown' && (
                  <div className="flex justify-between border-b pb-3">
                    <span className="font-medium text-gray-700">Color:</span>
                    <span className="text-gray-900">{result.vehicleInfo.color}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="font-medium text-gray-700">Status:</span>
                  <span className={`font-semibold ${
                    result.vehicleInfo.status === 'Stolen' ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {result.vehicleInfo.status}
                  </span>
                </div>
              </div>

              {result.vehicleInfo.status === 'Stolen' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
                  <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-red-900">Alert: Stolen Vehicle</p>
                    <p className="text-sm text-red-700 mt-1">This vehicle has been reported as stolen. Take appropriate action.</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[400px] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-center text-gray-500">
                <Car className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Vehicle information will appear here</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default VehicleIdentifier;
