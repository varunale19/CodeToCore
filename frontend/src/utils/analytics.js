import { api } from '../api';

// Track user subject attempt
export const trackSubjectAttempt = async (subjectId, subjectName, topicId = null) => {
  try {
    // Get user info from localStorage
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    
    const userId = user._id || user.id;
    if (!user || !userId) {
      console.log('No user found for tracking');
      return null;
    }

    const response = await api.post('/admin/analytics/track-attempt', {
      userId: userId,
      subjectId,
      subjectName,
      topicId
    });

    console.log('Subject attempt tracked:', response.data);
    return response.data;
  } catch (error) {
    console.error('Failed to track subject attempt:', error);
    return null;
  }
};

// Get subject by topic name (helper function)
export const getSubjectByTopic = async (topicName) => {
  try {
    const response = await api.get('/public/subjects');
    const subjects = response.data;
    
    // Find which subject contains this topic
    for (const subject of subjects) {
      const topicsResponse = await api.get(`/public/topics/${subject.name}`);
      const topics = topicsResponse.data;
      
      if (topics.some(topic => topic.name === topicName || topic._id === topicName)) {
        return subject;
      }
    }
    
    return null;
  } catch (error) {
    console.error('Failed to get subject by topic:', error);
    return null;
  }
};

// Track attempt when user visits a topic page
export const trackTopicVisit = async (topicId, topicName) => {
  try {
    const subject = await getSubjectByTopic(topicName);
    if (subject) {
      return await trackSubjectAttempt(subject._id, subject.name, topicId);
    }
    return null;
  } catch (error) {
    console.error('Failed to track topic visit:', error);
    return null;
  }
};
