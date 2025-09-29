import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface CreateTabDialogProps {
  onTabCreated: () => void;
}

const CreateTabDialog: React.FC<CreateTabDialogProps> = ({ onTabCreated }) => {
  return (
    <Button disabled>
      <Plus className="h-4 w-4 ml-2" />
      צור לשונית חדשה
    </Button>
  );
};

export default CreateTabDialog;