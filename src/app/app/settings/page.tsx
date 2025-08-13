'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ButtonSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/contexts/AuthContext';
import { UserDocument } from '@/types';

const settingsFormSchema = z.object({
  apiBaseUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
});

type SettingsFormData = z.infer<typeof settingsFormSchema>;

export default function SettingsPage() {
  const { user, userDocument, updateUserDocument } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const form = useForm<SettingsFormData>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      apiBaseUrl: userDocument?.apiBaseUrl || '',
    },
  });

  // Reset form when userDocument changes
  React.useEffect(() => {
    if (userDocument) {
      form.reset({
        apiBaseUrl: userDocument.apiBaseUrl || '',
      });
    }
  }, [userDocument, form]);

  const onSubmit = async (data: SettingsFormData) => {
    if (!user) {
      setErrorMessage('You must be logged in to update settings');
      return;
    }

    setIsUpdating(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const updateData: Partial<UserDocument> = {};

      // Only include apiBaseUrl if it's not empty
      if (data.apiBaseUrl && data.apiBaseUrl.trim() !== '') {
        updateData.apiBaseUrl = data.apiBaseUrl.trim();
      } else {
        // If empty, we want to remove the field by setting it to undefined
        updateData.apiBaseUrl = undefined;
      }

      await updateUserDocument(updateData);
      
      setSuccessMessage('Settings updated successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (error) {
      console.error('Error updating settings:', error);
      setErrorMessage('Failed to update settings. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (!user || !userDocument) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="space-y-6">
        {/* Profile Information */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>
              Your account details and profile information.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email
                </label>
                <div className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {userDocument.email}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Display Name
                </label>
                <div className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {userDocument.displayName || 'Not set'}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Member Since
                </label>
                <div className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {userDocument.createdAt.toDate().toLocaleDateString()}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Last Login
                </label>
                <div className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {userDocument.lastLoginAt.toDate().toLocaleDateString()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Settings */}
        <Card>
          <CardHeader>
            <CardTitle>API Configuration</CardTitle>
            <CardDescription>
              Override the default n8n API base URL for custom instances.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="apiBaseUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom API Base URL</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://your-n8n-instance.com"
                          {...field}
                          disabled={isUpdating}
                        />
                      </FormControl>
                      <FormMessage />
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Leave empty to use the default API endpoint. This setting allows you to use a different n8n instance.
                      </div>
                    </FormItem>
                  )}
                />
                
                {errorMessage && (
                  <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
                    {errorMessage}
                  </div>
                )}
                
                {successMessage && (
                  <div className="text-sm text-green-600 bg-green-50 dark:bg-green-900/20 p-3 rounded-md">
                    {successMessage}
                  </div>
                )}
                
                <Button 
                  type="submit" 
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <>
                      <ButtonSpinner />
                      Updating...
                    </>
                  ) : (
                    'Update Settings'
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}