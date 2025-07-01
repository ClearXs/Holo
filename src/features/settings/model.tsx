'use client';

import ContentSection from './components/content-section';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Vendor } from '@/services/llm';
import Empty from '@/components/error/empty-data';
import {
  IconAlignLeft,
  IconDeviceImacFilled,
  IconFileExport,
  IconFileImport,
} from '@tabler/icons-react';
import DefaultModelDialog from './components/default-model-dialog';
import { Config } from '@/services/config';
import { SettingsProps } from './settings';
import ModelDetails from './components/model-details';
import SidebarVendor from './components/sidebar-vendor';
import ModelTableDialog from './components/model-table-dialog';
import { ModelsJsonDialog } from './components/import-models-json.dialog';

export type Props = {
  config: Config;
  updateConfig: SettingsProps['updateConfig'];
};

export default function SettingsModel({ config, updateConfig }: Props) {
  const [selectVendor, setSelectVendor] = useState<Vendor | undefined>(
    undefined
  );
  const [openDefaultDialog, setDefaultOpenDialog] = useState<boolean>(false);
  const [openManageModelDialog, setOpenManageModelDialog] =
    useState<boolean>(false);
  const [openImportModelsJsonDialog, setOpenImportModelsJsonDialog] =
    useState<boolean>(false);

  return (
    <>
      <ContentSection
        title='Models'
        desc='Configures LLM Vendor and Models'
        operation={
          <div className='flex flex-row gap-2 items-center'>
            <Button size='sm' onClick={() => setOpenManageModelDialog(true)}>
              <IconAlignLeft /> Manage Models
            </Button>
            <Button
              size='sm'
              variant='outline'
              onClick={() => setDefaultOpenDialog(true)}
            >
              <IconDeviceImacFilled /> Default
            </Button>
            <Button
              size='sm'
              variant='outline'
              onClick={() => setOpenImportModelsJsonDialog(true)}
            >
              <IconFileImport /> Import
            </Button>
            <Button
              size='sm'
              variant='outline'
              onClick={() => {
                window.open('/backend/llm/export_vendor');
              }}
            >
              <IconFileExport /> Export
            </Button>
          </div>
        }
      >
        <div className='flex flex-row gap-2 w-full'>
          <SidebarVendor
            config={config}
            updateConfig={updateConfig}
            onSelectVendor={setSelectVendor}
          />
          {selectVendor === undefined ? (
            <Empty title='No vendor selected'></Empty>
          ) : (
            <ModelDetails vendor={selectVendor} />
          )}
        </div>
      </ContentSection>
      <DefaultModelDialog
        open={openDefaultDialog}
        openChange={setDefaultOpenDialog}
        config={config}
        updateConfig={updateConfig}
      />
      <ModelTableDialog
        open={openManageModelDialog}
        openChange={setOpenManageModelDialog}
      />
      <ModelsJsonDialog
        open={openImportModelsJsonDialog}
        onOpenChange={setOpenImportModelsJsonDialog}
      />
    </>
  );
}
