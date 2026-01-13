import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import MainLayout from '../../components/Layout/MainLayout';
import api from '../../config/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const ReviewSubmissionForm = () => {
  const { instanceId } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    defaultValues: {
      meetings: [{ meeting_date: '', place: '', attendees_count: '', important_leaders: '', agenda_summary: '' }],
      assembly_feedbacks: [{ assembly_name: '', assembly_incharge_name: '', feedback: '' }]
    }
  });
  const [loading, setLoading] = useState(false);
  const [orgDistricts, setOrgDistricts] = useState([]);
  const [meetingDocuments, setMeetingDocuments] = useState([]);

  const { fields: meetingFields, append: appendMeeting, remove: removeMeeting } = useFieldArray({
    control,
    name: 'meetings'
  });

  const { fields: feedbackFields, append: appendFeedback, remove: removeFeedback } = useFieldArray({
    control,
    name: 'assembly_feedbacks'
  });

  useEffect(() => {
    fetchOrgDistricts();
  }, []);

  const fetchOrgDistricts = async () => {
    try {
      const divisions = await api.get('/common/divisions');
      // Fetch all org districts for all divisions
      const allOrgDistricts = [];
      for (const div of divisions.data) {
        const districts = await api.get(`/common/divisions/${div.id}/districts`);
        for (const dist of districts.data) {
          const orgDists = await api.get(`/common/districts/${dist.id}/org-districts`);
          allOrgDistricts.push(...orgDists.data);
        }
      }
      setOrgDistricts(allOrgDistricts);
    } catch (error) {
      console.error('Error fetching org districts:', error);
    }
  };

  const handleMeetingDocuments = (meetingIndex, files) => {
    setMeetingDocuments(prev => ({
      ...prev,
      [meetingIndex]: Array.from(files)
    }));
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Prepare meetings with documents
      const meetingsWithDocs = data.meetings.map((meeting, index) => ({
        ...meeting,
        documents: meetingDocuments[index]?.map(file => ({
          file_name: file.name,
          file_path: `/uploads/${file.name}`,
          file_type: file.type,
          doc_type: file.name.includes('attendance') ? 'attendance' : 
                    file.name.includes('photo') ? 'photo' : 'other'
        })) || []
      }));

      const submissionData = {
        ...data,
        meetings: meetingsWithDocs
      };

      await api.post(`/reviews/${instanceId}/submit`, submissionData);
      toast.success('Review submitted successfully');
      navigate('/my-reviews');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto">
        <div className="card">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Submit Review Report</h1>
            <p className="text-sm text-gray-600 mt-1">
              Fill in your comprehensive review report / आपला सर्वसमावेशक पुनरावलोकन अहवाल भरा
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Basic Information */}
            <div className="border rounded-lg p-6 bg-gray-50">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Basic Information / मूलभूत माहिती
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Organizational District / संघटनात्मक जिल्हा *</label>
                  <select
                    {...register('organizational_district_id', { required: true })}
                    className="form-input"
                  >
                    <option value="">Select / निवडा</option>
                    {orgDistricts.map(od => (
                      <option key={od.id} value={od.id}>
                        {od.name_english} / {od.name_marathi}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Block / ब्लॉक</label>
                  <input
                    type="text"
                    {...register('block')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Assembly / विधानसभा</label>
                  <input
                    type="text"
                    {...register('assembly')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">District Incharge / जिल्हा प्रभारी</label>
                  <input
                    type="text"
                    {...register('district_incharge')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Assembly Incharge / विधानसभा प्रभारी</label>
                  <input
                    type="text"
                    {...register('assembly_incharge')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">DCC President / जिल्हाध्यक्ष</label>
                  <input
                    type="text"
                    {...register('dcc_president')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Block President / ब्लॉक अध्यक्ष</label>
                  <input
                    type="text"
                    {...register('block_president')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Report Date / तारीख</label>
                  <input
                    type="date"
                    {...register('report_date')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Month/Year / महिना/वर्ष</label>
                  <input
                    type="text"
                    {...register('report_month_year')}
                    className="form-input"
                    placeholder="E.g., December 2025"
                  />
                </div>
              </div>
            </div>

            {/* Visit Information */}
            <div className="border rounded-lg p-6 bg-gray-50">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Visit Information / भेट माहिती
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">
                    Constituency Visit From / मतदारसंघाला भेटीच्या तारखा (पासून)
                  </label>
                  <input
                    type="date"
                    {...register('constituency_visit_from')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Constituency Visit To / मतदारसंघाला भेटीच्या तारखा (पर्यंत)
                  </label>
                  <input
                    type="date"
                    {...register('constituency_visit_to')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Days Spent in Constituency / मतदारसंघात दिलेले एकूण दिवस
                  </label>
                  <input
                    type="number"
                    {...register('constituency_days_spent')}
                    className="form-input"
                    min="0"
                  />
                </div>

                <div>
                  <label className="form-label">
                    District Visit From / जिल्ह्याला भेटीच्या तारखा (पासून)
                  </label>
                  <input
                    type="date"
                    {...register('district_visit_from')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">
                    District Visit To / जिल्ह्याला भेटीच्या तारखा (पर्यंत)
                  </label>
                  <input
                    type="date"
                    {...register('district_visit_to')}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Days Spent in District / जिल्ह्यात दिलेले एकूण दिवस
                  </label>
                  <input
                    type="number"
                    {...register('district_days_spent')}
                    className="form-input"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Meetings */}
            <div className="border rounded-lg p-6 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">
                  Meeting Information / बैठक माहिती
                </h2>
                <button
                  type="button"
                  onClick={() => appendMeeting({ meeting_date: '', place: '', attendees_count: '', important_leaders: '', agenda_summary: '' })}
                  className="btn-primary text-sm flex items-center"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Meeting
                </button>
              </div>

              <div>
                <label className="form-label">
                  Total Number of Meetings / एकूण बैठकांची संख्या
                </label>
                <input
                  type="number"
                  {...register('total_meetings')}
                  className="form-input mb-4"
                  min="0"
                />
              </div>

              {meetingFields.map((field, index) => (
                <div key={field.id} className="border rounded-lg p-4 mb-4 bg-white">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-medium">Meeting {index + 1} / बैठक {index + 1}</h3>
                    {meetingFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMeeting(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Meeting Date / बैठकीची तारीख</label>
                      <input
                        type="date"
                        {...register(`meetings.${index}.meeting_date`)}
                        className="form-input"
                      />
                    </div>

                    <div>
                      <label className="form-label">Place / ठिकाण</label>
                      <input
                        type="text"
                        {...register(`meetings.${index}.place`)}
                        className="form-input"
                      />
                    </div>

                    <div>
                      <label className="form-label">Number of Attendees / एकूण उपस्थिती</label>
                      <input
                        type="number"
                        {...register(`meetings.${index}.attendees_count`)}
                        className="form-input"
                        min="0"
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        Important Leaders (Name & Mobile) / महत्वाचे नेते वा पदाधिकारी
                      </label>
                      <textarea
                        {...register(`meetings.${index}.important_leaders`)}
                        className="form-input"
                        rows="2"
                        placeholder="Name: John Doe, Mobile: 9876543210"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="form-label">
                        Agenda Summary / बैठकीचा कार्यक्रम, झालेलीचर्चा व ठराव
                      </label>
                      <textarea
                        {...register(`meetings.${index}.agenda_summary`)}
                        className="form-input"
                        rows="3"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="form-label">
                        Upload Documents / दस्तऐवज अपलोड करा
                        <span className="text-xs text-gray-500 ml-2">
                          (Attendance sheet, Photos, Other documents)
                        </span>
                      </label>
                      <input
                        type="file"
                        multiple
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        onChange={(e) => handleMeetingDocuments(index, e.target.files)}
                        className="form-input"
                      />
                      {meetingDocuments[index] && (
                        <p className="text-xs text-gray-600 mt-1">
                          {meetingDocuments[index].length} file(s) selected
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Activities and Reports */}
            <div className="border rounded-lg p-6 bg-gray-50">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Activities & Reports / क्रियाकलाप आणि अहवाल
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="form-label">
                    Activities/Programmes in Constituency / मतदारसंघात घेतलेले कार्यक्रम/उपक्रम
                  </label>
                  <textarea
                    {...register('constituency_activities')}
                    className="form-input"
                    rows="4"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Overall Report / एकूण अहवाल
                  </label>
                  <textarea
                    {...register('overall_report')}
                    className="form-input"
                    rows="4"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Organizational Work / संघटनात्मक कामकाज
                    <span className="text-xs text-gray-500 ml-2">
                      (Member Registration / Expansion / Meetings / Coordination)
                    </span>
                  </label>
                  <textarea
                    {...register('organizational_work')}
                    className="form-input"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Outreach and People Contact / जनसंपर्क व लोकांशी संवाद
                    <span className="text-xs text-gray-500 ml-2">
                      (Visits / Outreach Programs / Social Media Activity)
                    </span>
                  </label>
                  <textarea
                    {...register('outreach_people_contact')}
                    className="form-input"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Protests and Party's Stand / आंदोलन व पक्षाची भूमिका
                    <span className="text-xs text-gray-500 ml-2">
                      (Protests / Submissions / Local Issues)
                    </span>
                  </label>
                  <textarea
                    {...register('protests_party_stand')}
                    className="form-input"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Employment & Welfare Initiatives / रोजगार व लोककल्याण उपक्रम
                    <span className="text-xs text-gray-500 ml-2">
                      (Camps / Service Projects)
                    </span>
                  </label>
                  <textarea
                    {...register('employment_welfare')}
                    className="form-input"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Important Social Media Posts / महत्त्वाच्या सोशल मीडिया पोस्टिंग्स
                    <span className="text-xs text-gray-500 ml-2">
                      (Links / Details)
                    </span>
                  </label>
                  <textarea
                    {...register('social_media_posts')}
                    className="form-input"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Media Publicity / माध्यम प्रसिद्धी
                    <span className="text-xs text-gray-500 ml-2">
                      (Print / TV / Radio / Online Media)
                    </span>
                  </label>
                  <textarea
                    {...register('media_publicity')}
                    className="form-input"
                    rows="3"
                  />
                </div>
              </div>
            </div>

            {/* Assembly Feedback */}
            <div className="border rounded-lg p-6 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">
                  Assembly Incharge Feedback / विधानसभा प्रभारींबद्दल प्रतिक्रिया
                </h2>
                <button
                  type="button"
                  onClick={() => appendFeedback({ assembly_name: '', assembly_incharge_name: '', feedback: '' })}
                  className="btn-primary text-sm flex items-center"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Assembly
                </button>
              </div>

              {feedbackFields.map((field, index) => (
                <div key={field.id} className="border rounded-lg p-4 mb-4 bg-white">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-medium">Assembly {index + 1}</h3>
                    {feedbackFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeFeedback(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="form-label">Assembly Name / विधानसभा</label>
                      <input
                        type="text"
                        {...register(`assembly_feedbacks.${index}.assembly_name`)}
                        className="form-input"
                      />
                    </div>

                    <div>
                      <label className="form-label">Assembly Incharge Name / विधानसभा प्रभारी</label>
                      <input
                        type="text"
                        {...register(`assembly_feedbacks.${index}.assembly_incharge_name`)}
                        className="form-input"
                      />
                    </div>

                    <div>
                      <label className="form-label">Feedback / विधानसभा प्रभारींबद्दल प्रतिक्रिया</label>
                      <textarea
                        {...register(`assembly_feedbacks.${index}.feedback`)}
                        className="form-input"
                        rows="3"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Future Plans & Suggestions */}
            <div className="border rounded-lg p-6 bg-gray-50">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Future Plans & Suggestions / भविष्याच्या योजना आणि सूचना
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="form-label">
                    Future Plans/Targets for Next Month / आगामी योजना / पुढील महिन्याचे उद्दिष्ट
                  </label>
                  <textarea
                    {...register('future_plans')}
                    className="form-input"
                    rows="4"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Feedback & Suggestions / सूचना, प्रतिक्रिया
                  </label>
                  <textarea
                    {...register('feedback_suggestions')}
                    className="form-input"
                    rows="4"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Suggestions / Issues / Needs / सूचना / अडचणी / गरज
                  </label>
                  <textarea
                    {...register('suggestions_issues_needs')}
                    className="form-input"
                    rows="4"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={() => navigate('/my-reviews')}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Submit Review / अहवाल सबमिट करा'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default ReviewSubmissionForm;

