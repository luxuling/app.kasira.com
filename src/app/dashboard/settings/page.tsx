'use client';

import * as React from 'react';
import TaxRateForm from '@/sections/settings/tax-rate-form';
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageContent,
} from '@/components/ui/page-container';
import { Settings } from 'lucide-react';

export default function SettingsPage() {
  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Settings className="h-6 w-6" />
          <PageTitle description="Configure application settings">
            Settings
          </PageTitle>
        </div>
      </PageHeader>
      <PageContent>
        <TaxRateForm />
      </PageContent>
    </PageContainer>
  );
}
