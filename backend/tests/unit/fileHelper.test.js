import { describe, it, expect } from '../helpers/testFramework.js';
import { getUploadedFilePath } from '../../utils/fileHelper.js';

describe('File Helper Unit Tests', () => {
  it('returns empty string if file is undefined or null', () => {
    expect(getUploadedFilePath(null)).toBe('');
    expect(getUploadedFilePath(undefined)).toBe('');
  });

  it('returns the Cloudinary HTTPS URL as-is when present in file.path', () => {
    const file = {
      path: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      filename: 'sample.jpg',
    };
    expect(getUploadedFilePath(file)).toBe('https://res.cloudinary.com/demo/image/upload/sample.jpg');
  });

  it('returns HTTP URL as-is when present in file.path', () => {
    const file = {
      path: 'http://cdn.example.com/images/profile.png',
      filename: 'profile.png',
    };
    expect(getUploadedFilePath(file)).toBe('http://cdn.example.com/images/profile.png');
  });

  it('constructs /uploads/filename path for local disk uploads', () => {
    const file = {
      filename: 'profilePhoto-1710000000.jpg',
      path: 'uploads\\profilePhoto-1710000000.jpg',
    };
    expect(getUploadedFilePath(file)).toBe('/uploads/profilePhoto-1710000000.jpg');
  });
});
