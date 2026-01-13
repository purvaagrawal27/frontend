import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../config/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';

const Signup = () => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [orgDistricts, setOrgDistricts] = useState([]);
  const [positions, setPositions] = useState([{ id: Date.now() }]);
  const navigate = useNavigate();

  const selectedDivision = watch('division_id');
  const selectedDistrict = watch('district_id');

  useEffect(() => {
    fetchDivisions();
  }, []);

  useEffect(() => {
    if (selectedDivision) {
      fetchDistricts(selectedDivision);
      setValue('district_id', '');
      setValue('organizational_district_id', '');
    }
  }, [selectedDivision]);

  useEffect(() => {
    if (selectedDistrict) {
      fetchOrgDistricts(selectedDistrict);
      setValue('organizational_district_id', '');
    }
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
    setPositions(positions.filter(p => p.id !== id));
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Prepare positions data
      const currentPositions = positions.map((pos, index) => ({
        position_type: data[`position_type_${pos.id}`],
        committee_name: data[`committee_name_${pos.id}`],
        frontal_name: data[`frontal_name_${pos.id}`],
        department_name: data[`department_name_${pos.id}`],
        cell_name: data[`cell_name_${pos.id}`],
        level: data[`level_${pos.id}`],
        level_name: data[`level_name_${pos.id}`],
        position_name: data[`position_name_${pos.id}`],
        position_name_marathi: data[`position_name_marathi_${pos.id}`],
        year_from: data[`year_from_${pos.id}`],
        is_current: true,
        state: data[`state_${pos.id}`],
        state_district: data[`state_district_${pos.id}`],
      }));

      const signupData = {
        ...data,
        current_positions: currentPositions,
      };

      await api.post('/auth/signup', signupData);
      toast.success('Signup request submitted successfully. Admin will review and approve your request.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit signup request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-text-link to-secondary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-2xl p-8 border-t-4 border-primary">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <img 
                src="/congress-logo.png" 
                alt="Congress Logo" 
                className="h-20 w-20 object-contain"
                style={{ borderRadius: '50%' }}
              />
            </div>
            <h1 className="text-4xl font-bold text-primary">MPCC Connect</h1>
            <p className="text-xl text-text-dark mt-2 font-semibold">Office Bearer Registration</p>
            <p className="text-base text-text-dark mt-2 font-medium">कार्यालय वाहक नोंदणी</p>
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
                <div key={pos.id} className="border rounded-lg p-4 mb-4 bg-gray-50">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-medium">Position {index + 1}</h3>
                    {positions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePosition(pos.id)}
                        className="text-red-600 text-sm hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Position Name *</label>
                      <input
                        type="text"
                        {...register(`position_name_${pos.id}`, { required: true })}
                        className="form-input"
                      />
                    </div>

                    <div>
                      <label className="form-label">Year From *</label>
                      <input
                        type="number"
                        {...register(`year_from_${pos.id}`, { required: true })}
                        className="form-input"
                        min="1900"
                        max="2100"
                      />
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

            {/* Submit Button */}
            <div className="flex justify-between items-center pt-6 border-t">
              <Link to="/login" className="text-primary hover:underline">
                Already have an account? Login
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Submit Registration'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;

