import { FileNode } from './types';

export const JARVIS_FILE_STRUCTURE: FileNode = {
  name: 'JARVIS',
  type: 'folder',
  children: [
    {
      name: 'cloud',
      type: 'folder',
      children: [
        { name: '_init_.py', type: 'file' },
        {
          name: 'aws',
          type: 'folder',
          children: [
            { name: '_init_.py', type: 'file' },
            { name: 'kinesis.py', type: 'file' },
            { name: 's3.py', type: 'file' },
            { name: 'lambda.py', type: 'file' },
          ]
        },
        {
          name: 'google_cloud',
          type: 'folder',
          children: [
            { name: '_init_.py', type: 'file' },
            { name: 'pubsub.py', type: 'file' },
            { name: 'storage.py', type: 'file' },
            { name: 'functions.py', type: 'file' },
          ]
        },
        {
          name: 'azure',
          type: 'folder',
          children: [
            { name: '_init_.py', type: 'file' },
            { name: 'event_hub.py', type: 'file' },
            { name: 'blob_storage.py', type: 'file' },
            { name: 'functions.py', type: 'file' },
          ]
        }
      ]
    },
    {
      name: 'framework',
      type: 'folder',
      children: [
        { name: '_init_.py', type: 'file' },
        {
          name: 'ai',
          type: 'folder',
          children: [
            { name: '_init_.py', type: 'file' },
            { name: 'deep_learning.py', type: 'file' },
            { name: 'knowledge_graph.py', type: 'file' },
            { name: 'contextual_understanding.py', type: 'file' },
          ]
        },
        {
          name: 'chatbot',
          type: 'folder',
          children: [
            { name: '_init_.py', type: 'file' },
            { name: 'chatbot.py', type: 'file' },
            { name: 'responses.py', type: 'file' },
          ]
        },
        {
          name: 'image_recognition',
          type: 'folder',
          children: [
            { name: '_init_.py', type: 'file' },
            { name: 'image_recognition.py', type: 'file' },
            { name: 'models.py', type: 'file' },
          ]
        },
        {
          name: 'voice_assistant',
          type: 'folder',
          children: [
            { name: '_init_.py', type: 'file' },
            { name: 'voice_assistant.py', type: 'file' },
            { name: 'speech_to_text.py', type: 'file' },
          ]
        }
      ]
    },
    { name: 'main.py', type: 'file' },
    { name: 'requirements.txt', type: 'file' },
    { name: 'config.py', type: 'file' },
    {
      name: 'data',
      type: 'folder',
      children: [
        { name: 'data.csv', type: 'file' },
        { name: 'stopwords.txt', type: 'file' }
      ]
    }
  ]
};
