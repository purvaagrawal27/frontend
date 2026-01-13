import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../../config/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import MainLayout from '../../components/Layout/MainLayout';
import { ORGANIZATIONS, POSITIONS, INDIAN_STATES, MAHARASHTRA_DISTRICTS } from '../../data/organizationData';

const OfficeBearerForm = () => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [orgDistricts, setOrgDistricts] = useState([]);
  const [positions, setPositions] = useState([{ id: Date.now() }]);
  const [positionOrgTypes, setPositionOrgTypes] = useState({});
  const [positionStates, setPositionStates] = useState({});
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const selectedDivision = watch('division_id');
  const selectedDistrict = watch('district_id');

  useEffect(() => {
    fetchDivisions();
    if (isEditMode) {
      // Load office bearer data for edit mode
      fetchOfficeBearerData();
    }
  }, [id]);

  const fetchOfficeBearerData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/office-bearers/${id}`);
      const data = response.data;
      
      // Set form values
      Object.keys(data).forEach(key => {
        if (key !== 'positions' && key !== 'current_positions') {
          setValue(key, data[key]);
        }
      });
    } catch (error) {
      toast.error('Failed to load office bearer data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDivision) {
      fetchDistricts(selectedDivision);
      if (!isEditMode) {
        setValue('district_id', '');
        setValue('organizational_district_id', '');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDivision]);

  useEffect(() => {
    if (selectedDistrict) {
      fetchOrgDistricts(selectedDistrict);
      if (!isEditMode) {
        setValue('organizational_district_id', '');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDistrict]);

  const fetchDivisions = async () => {
    try {
      const response = await api.get('/common/divisions');
      setDivisions(response.data);
    } catch (error) {
      console.error('Error fetching divisions:', error);
    }
  };

  const fetchDistricts = async (divisionId) => {
    try {
      const response = await api.get(`/common/divisions/${divisionId}/districts`);
      setDistricts(response.data);
    } catch (error) {
      console.error('Error fetching districts:', error);
    }
  };

  const fetchOrgDistricts = async (districtId) => {
    try {
      const response = await api.get(`/common/districts/${districtId}/org-districts`);
      setOrgDistricts(response.data);
    } catch (error) {
      console.error('Error fetching org districts:', error);
    }
  };

  const addPosition = () => {
    setPositions([...positions, { id: Date.now() }]);
  };

  const removePosition = (id) => {
    if (positions.length > 1) {
      setPositions(positions.filter(p => p.id !== id));
      // Clean up tracking states
      const newOrgTypes = { ...positionOrgTypes };
      const newStates = { ...positionStates };
      delete newOrgTypes[id];
      delete newStates[id];
      setPositionOrgTypes(newOrgTypes);
      setPositionStates(newStates);
    } else {
      toast.error('At least one position is required');
    }
  };

  const handleOrgTypeChange = (posId, orgType) => {
    setPositionOrgTypes({ ...positionOrgTypes, [posId]: orgType });
    // Clear the sub-organization selection when type changes
    setValue(`sub_organization_${posId}`, '');
  };

  const handleStateChange = (posId, state) => {
    setPositionStates({ ...positionStates, [posId]: state });
    // Clear the district selection when state changes
    setValue(`state_district_${posId}`, '');
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Prepare positions data
      const currentPositions = positions.map((pos) => ({
        position_type: data[`position_type_${pos.id}`],
        committee_name: data[`committee_name_${pos.id}`] || null,
        frontal_name: data[`frontal_name_${pos.id}`] || null,
        department_name: data[`department_name_${pos.id}`] || null,
        cell_name: data[`cell_name_${pos.id}`] || null,
        level: data[`level_${pos.id}`],
        level_name: data[`level_name_${pos.id}`] || null,
        position_name: data[`position_name_${pos.id}`],
        position_name_marathi: data[`position_name_marathi_${pos.id}`] || null,
        year_from: data[`year_from_${pos.id}`],
        is_current: true,
        state: data[`state_${pos.id}`] || null,
        state_district: data[`state_district_${pos.id}`] || null,
      })).filter(pos => pos.position_name && pos.year_from);

      if (currentPositions.length === 0) {
        toast.error('Please add at least one complete position');
        setLoading(false);
        return;
      }

      const officeBearerData = {
        // User account
        email: data.email,
        phone: data.mobile_number,
        role: 'office_bearer',
        
        // Personal details
        full_name_english: data.full_name_english,
        full_name_marathi: data.full_name_marathi || null,
        gender: data.gender,
        gender_other: data.gender === 'other' ? data.gender_other : null,
        mobile_number: data.mobile_number,
        whatsapp_number: data.whatsapp_number || data.mobile_number,
        address: data.address,
        birth_date: data.birth_date,
        voter_id: data.voter_id || null,
        religion: data.religion || null,
        caste_english: data.caste_english || null,
        caste_marathi: data.caste_marathi || null,
        category: data.category || null,
        is_divyang: data.divyang === 'yes',
        
        // Experience
        division_id: parseInt(data.division_id),
        district_id: parseInt(data.district_id),
        organizational_district_id: parseInt(data.organizational_district_id),
        block: data.block || null,
        
        // Optional fields
        educational_qualification: data.educational_qualification || null,
        election_experience: data.election_experience || null,
        facebook_url: data.facebook_url || null,
        twitter_url: data.twitter_url || null,
        instagram_url: data.instagram_url || null,
        youtube_url: data.youtube_url || null,
        
        // Positions
        positions: currentPositions
      };

      if (isEditMode) {
        await api.put(`/office-bearers/${id}`, officeBearerData);
        toast.success('Office Bearer updated successfully!');
      } else {
        await api.post('/office-bearers', officeBearerData);
        toast.success('Office Bearer created successfully!');
      }
      
      navigate('/office-bearers');
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} office bearer`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-2xl p-8 border-t-4 border-primary">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-primary">
              {isEditMode ? 'Edit Office Bearer' : 'Create Office Bearer'}
            </h1>
            <p className="text-gray-600 mt-2">
              {isEditMode ? 'Update office bearer information' : 'Add a new office bearer to the system'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Personal Details */}
            <div>
              <h2 className="text-xl font-bold text-text-dark mb-4 border-b-2 border-primary pb-2">
                Personal Details / वैयक्तिक तपशील
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">Full Name (English) *</label>
                  <input
                    type="text"
                    {...register('full_name_english', { required: 'Full name is required' })}
                    className="form-input"
                  />
                  {errors.full_name_english && <p className="form-error">{errors.full_name_english.message}</p>}
                </div>

                <div>
                  <label className="form-label">संपूर्ण नाव (मराठी) *</label>
                  <input
                    type="text"
                    {...register('full_name_marathi', { required: 'Full name in Marathi is required' })}
                    className="form-input"
                  />
                  {errors.full_name_marathi && <p className="form-error">{errors.full_name_marathi.message}</p>}
                </div>

                <div>
                  <label className="form-label">Gender / लिंग *</label>
                  <div className="flex flex-wrap gap-4 mt-2">
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('gender', { required: true })} value="female" className="mr-2" />
                      Female / स्त्री
                    </label>
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('gender')} value="male" className="mr-2" />
                      Male / पुरुष
                    </label>
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('gender')} value="transgender" className="mr-2" />
                      Transgender / पारलिंगी
                    </label>
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('gender')} value="other" className="mr-2" />
                      Other / इतर
                    </label>
                  </div>
                  {errors.gender && <p className="form-error">Gender is required</p>}
                </div>

                {watch('gender') === 'other' && (
                  <div>
                    <label className="form-label">Please specify</label>
                    <input type="text" {...register('gender_other')} className="form-input" />
                  </div>
                )}

                <div>
                  <label className="form-label">Mobile Number / मोबाईल क्रमांक *</label>
                  <input
                    type="tel"
                    {...register('mobile_number', {
                      required: 'Mobile number is required',
                      pattern: { value: /^[0-9]{10}$/, message: 'Invalid mobile number' }
                    })}
                    className="form-input"
                    maxLength="10"
                  />
                  {errors.mobile_number && <p className="form-error">{errors.mobile_number.message}</p>}
                </div>

                <div>
                  <label className="form-label">WhatsApp Number / WhatsApp क्रमांक</label>
                  <input
                    type="tel"
                    {...register('whatsapp_number', {
                      pattern: { value: /^[0-9]{10}$/, message: 'Invalid WhatsApp number' }
                    })}
                    className="form-input"
                    maxLength="10"
                  />
                  {errors.whatsapp_number && <p className="form-error">{errors.whatsapp_number.message}</p>}
                </div>

                <div className="md:col-span-2">
                  <label className="form-label">Address / पत्ता *</label>
                  <textarea
                    {...register('address', { required: 'Address is required' })}
                    className="form-input"
                    rows="3"
                  />
                  {errors.address && <p className="form-error">{errors.address.message}</p>}
                </div>

                <div>
                  <label className="form-label">Birth Date / जन्मतारीख *</label>
                  <input
                    type="date"
                    {...register('birth_date', { required: 'Birth date is required' })}
                    className="form-input"
                  />
                  {errors.birth_date && <p className="form-error">{errors.birth_date.message}</p>}
                </div>

                <div>
                  <label className="form-label">Voter ID EPIC / मतदार ओळखपत्र</label>
                  <input
                    type="text"
                    {...register('voter_id')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Religion / धर्म *</label>
                  <select {...register('religion', { required: true })} className="form-input">
                    <option value="">Select Religion</option>
                    <option value="hindu">Hindu / हिंदू</option>
                    <option value="muslim">Muslim / मुस्लीम</option>
                    <option value="christian">Christian / ख्रिश्चन</option>
                    <option value="sikh">Sikh / शीख</option>
                    <option value="buddhist">Buddhist / बौद्ध</option>
                    <option value="jain">Jain / जैन</option>
                    <option value="parsi">Parsi / पारशी</option>
                    <option value="jew">Jew / ज्यू</option>
                    <option value="atheist">Atheist / नास्तिक</option>
                    <option value="other">Other / इतर</option>
                  </select>
                  {errors.religion && <p className="form-error">Religion is required</p>}
                </div>

                <div>
                  <label className="form-label">Caste (English)</label>
                  <input type="text" {...register('caste_english')} className="form-input" />
                </div>

                <div>
                  <label className="form-label">जात (मराठी)</label>
                  <input type="text" {...register('caste_marathi')} className="form-input" />
                </div>

                <div>
                  <label className="form-label">Category / प्रवर्ग *</label>
                  <div className="flex flex-col gap-2 mt-2">
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('category', { required: true })} value="general" className="mr-2" />
                      General (Open) / साधारण (खुला)
                    </label>
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('category')} value="obc" className="mr-2" />
                      OBC / इतर मागासवर्गीय
                    </label>
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('category')} value="sc" className="mr-2" />
                      SC / अनुसूचित जाती
                    </label>
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('category')} value="st" className="mr-2" />
                      ST / अनुसूचित जमाती
                    </label>
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('category')} value="vjnt" className="mr-2" />
                      VJNT / विमुक्त जाती व भटक्या जमाती
                    </label>
                  </div>
                  {errors.category && <p className="form-error">Category is required</p>}
                </div>

                <div>
                  <label className="form-label">Divyang / दिव्यांग *</label>
                  <div className="flex gap-4 mt-2">
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('is_divyang', { required: true })} value="true" className="mr-2" />
                      Yes / हो
                    </label>
                    <label className="inline-flex items-center">
                      <input type="radio" {...register('is_divyang')} value="false" className="mr-2" />
                      No / नाही
                    </label>
                  </div>
                </div>

                <div>
                  <label className="form-label">Email ID / इमेल *</label>
                  <input
                    type="email"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
                    })}
                    className="form-input"
                  />
                  {errors.email && <p className="form-error">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="form-label">Phone (for login) *</label>
                  <input
                    type="tel"
                    {...register('phone', {
                      required: 'Phone is required',
                      pattern: { value: /^[0-9]{10}$/, message: 'Invalid phone number' }
                    })}
                    className="form-input"
                    maxLength="10"
                  />
                  {errors.phone && <p className="form-error">{errors.phone.message}</p>}
                </div>
              </div>
            </div>

            {/* Experience Details */}
            <div>
              <h2 className="text-xl font-bold text-text-dark mb-4 border-b-2 border-primary pb-2">
                Experience / अनुभव
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">Division / विभाग *</label>
                  <select {...register('division_id', { required: true })} className="form-input">
                    <option value="">Select Division</option>
                    {divisions.map(div => (
                      <option key={div.id} value={div.id}>
                        {div.name_english} / {div.name_marathi}
                      </option>
                    ))}
                  </select>
                  {errors.division_id && <p className="form-error">Division is required</p>}
                </div>

                <div>
                  <label className="form-label">District / जिल्हा *</label>
                  <select {...register('district_id', { required: true })} className="form-input" disabled={!selectedDivision}>
                    <option value="">Select District</option>
                    {districts.map(dist => (
                      <option key={dist.id} value={dist.id}>
                        {dist.name_english} / {dist.name_marathi}
                      </option>
                    ))}
                  </select>
                  {errors.district_id && <p className="form-error">District is required</p>}
                </div>

                <div>
                  <label className="form-label">Organizational District / संघटनात्मक जिल्हा *</label>
                  <select {...register('organizational_district_id', { required: true })} className="form-input" disabled={!selectedDistrict}>
                    <option value="">Select Org District</option>
                    {orgDistricts.map(org => (
                      <option key={org.id} value={org.id}>
                        {org.name_english} / {org.name_marathi}
                      </option>
                    ))}
                  </select>
                  {errors.organizational_district_id && <p className="form-error">Organizational District is required</p>}
                </div>

                <div>
                  <label className="form-label">Block / ब्लॉक</label>
                  <input type="text" {...register('block')} className="form-input" />
                </div>
              </div>
            </div>

            {/* Current Position - Simplified for signup */}
            <div>
              <div className="flex justify-between items-center mb-4 border-b-2 border-primary pb-2">
                <h2 className="text-xl font-bold text-text-dark">
                  Current Position / सध्याचे पद
                </h2>
                <button
                  type="button"
                  onClick={addPosition}
                  className="text-sm btn-primary"
                >
                  + Add Position
                </button>
              </div>

              {positions.map((pos, index) => (
                <div key={pos.id} className="border-2 border-gray-200 rounded-xl p-6 mb-6 bg-white shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-lg text-text-dark">Position {index + 1}</h3>
                    {positions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePosition(pos.id)}
                        className="text-red-600 text-sm font-medium hover:text-red-800 transition-colors"
                      >
                        ✕ Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Organization Type */}
                    <div className="md:col-span-2">
                      <label className="form-label">Organization Type / संघटना प्रकार *</label>
                      <select
                        {...register(`organization_type_${pos.id}`, { required: true })}
                        className="form-input"
                        onChange={(e) => handleOrgTypeChange(pos.id, e.target.value)}
                      >
                        <option value="">Select Organization Type</option>
                        <option value="committees">Committees / समित्या</option>
                        <option value="frontals">Frontals / आघाड्या</option>
                        <option value="departments">Departments / विभाग</option>
                        <option value="cells">Cells / प्रकोष्ठ</option>
                      </select>
                    </div>

                    {/* Sub-Organization (based on type) */}
                    {positionOrgTypes[pos.id] && (
                      <div className="md:col-span-2">
                        <label className="form-label">
                          {ORGANIZATIONS[positionOrgTypes[pos.id]]?.label} *
                        </label>
                        <select
                          {...register(`sub_organization_${pos.id}`, { required: true })}
                          className="form-input"
                        >
                          <option value="">Select {positionOrgTypes[pos.id]}</option>
                          {ORGANIZATIONS[positionOrgTypes[pos.id]]?.options.map(opt => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label_en} / {opt.label_mr}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Position */}
                    <div className="md:col-span-2">
                      <label className="form-label">Position / पद *</label>
                      <select
                        {...register(`position_name_${pos.id}`, { required: true })}
                        className="form-input"
                      >
                        <option value="">Select Position</option>
                        {POSITIONS.map(position => (
                          <option key={position.value} value={position.value}>
                            {position.label_en} / {position.label_mr}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* State */}
                    <div>
                      <label className="form-label">State / राज्य</label>
                      <select
                        {...register(`state_${pos.id}`)}
                        className="form-input"
                        onChange={(e) => handleStateChange(pos.id, e.target.value)}
                      >
                        <option value="">Select State</option>
                        {INDIAN_STATES.map(state => (
                          <option key={state.value} value={state.value}>
                            {state.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* District */}
                    <div>
                      <label className="form-label">District / जिल्हा</label>
                      <select
                        {...register(`state_district_${pos.id}`)}
                        className="form-input"
                        disabled={!positionStates[pos.id]}
                      >
                        <option value="">Select District</option>
                        {positionStates[pos.id] === 'maharashtra' && 
                          MAHARASHTRA_DISTRICTS.map(district => (
                            <option key={district} value={district}>
                              {district}
                            </option>
                          ))
                        }
                        {positionStates[pos.id] && positionStates[pos.id] !== 'maharashtra' && (
                          <option value="other">Other (State district)</option>
                        )}
                      </select>
                      <p className="text-xs text-gray-500 mt-1">
                        * Full district list available for Maharashtra only
                      </p>
                    </div>

                    {/* Block */}
                    <div>
                      <label className="form-label">Block / ब्लॉक</label>
                      <input
                        type="text"
                        {...register(`block_${pos.id}`)}
                        className="form-input"
                        placeholder="Enter block name"
                      />
                    </div>

                    {/* Year From */}
                    <div>
                      <label className="form-label">Year From / वर्ष (पासून) *</label>
                      <input
                        type="number"
                        {...register(`year_from_${pos.id}`, { required: true })}
                        className="form-input"
                        min="1900"
                        max="2100"
                        placeholder="e.g., 2024"
                      />
                    </div>

                    {/* Year To */}
                    <div>
                      <label className="form-label">Year To / वर्ष (पर्यंत)</label>
                      <input
                        type="number"
                        {...register(`year_to_${pos.id}`)}
                        className="form-input"
                        min="1900"
                        max="2100"
                        placeholder="Leave blank if current"
                      />
                    </div>

                    {/* Current Position Checkbox */}
                    <div className="md:col-span-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          {...register(`is_current_${pos.id}`)}
                          className="form-checkbox h-4 w-4 text-primary rounded focus:ring-primary"
                          defaultChecked={true}
                        />
                        <span className="text-sm font-medium text-gray-700">
                          This is a current position / हे सध्याचे पद आहे
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Optional Fields */}
            <div>
              <h2 className="text-xl font-bold text-text-dark mb-4 border-b-2 border-primary pb-2">
                Optional Information / ऐच्छिक माहिती
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">Educational Qualification / शैक्षणिक पात्रता</label>
                  <select {...register('educational_qualification')} className="form-input">
                    <option value="">Select</option>
                    <option value="ssc_or_below">SSC or below / दहावी किंवा त्याखालील</option>
                    <option value="hsc">HSC / बारावी</option>
                    <option value="diploma">Diploma / डिप्लोमा</option>
                    <option value="bachelors">Bachelors/Graduate / पदवी/स्नातक</option>
                    <option value="post_graduate">Post Graduate / पदव्युत्तर</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Election Experience / निवडणुका लढवण्याचा अनुभव</label>
                  <input
                    type="text"
                    {...register('election_experience')}
                    className="form-input"
                    placeholder="Which Election"
                  />
                </div>

                <div>
                  <label className="form-label">Facebook Page URL</label>
                  <input type="url" {...register('facebook_url')} className="form-input" />
                </div>

                <div>
                  <label className="form-label">X/Twitter Handle URL</label>
                  <input type="url" {...register('twitter_url')} className="form-input" />
                </div>

                <div>
                  <label className="form-label">Instagram Handle URL</label>
                  <input type="url" {...register('instagram_url')} className="form-input" />
                </div>

                <div>
                  <label className="form-label">YouTube Channel URL</label>
                  <input type="url" {...register('youtube_url')} className="form-input" />
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={() => navigate('/office-bearers')}
                className="btn-secondary flex-1"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 flex justify-center items-center"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  isEditMode ? 'Update Office Bearer' : 'Create Office Bearer'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default OfficeBearerForm;

