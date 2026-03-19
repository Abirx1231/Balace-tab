import React, { useState, useRef } from 'react';
import type { Client, AuditEntry } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Phone, MapPin, ArrowLeft, Paperclip, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface ClientDetailProps {
  client: Client;
  audits: AuditEntry[];
  onAddAudit: (audit: {
    clientId: string;
    amount: number;
    date: Date;
    note?: string;
    attachment?: string;
  }) => void;
  onBack: () => void;
}

export const ClientDetail: React.FC<ClientDetailProps> = ({
  client,
  audits,
  onAddAudit,
  onBack,
}) => {
  const [auditInput, setAuditInput] = useState('');
  const [note, setNote] = useState('');
  const [attachment, setAttachment] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isPositive = client.currentBalance >= 0;
  const sortedAudits = [...audits].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleAuditSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let amount = 0;
    const trimmedInput = auditInput.trim();

    if (trimmedInput.startsWith('+') || trimmedInput.startsWith('-')) {
      amount = parseFloat(trimmedInput);
    } else {
      amount = parseFloat(trimmedInput);
    }

    if (isNaN(amount) || amount === 0) {
      alert('Please enter a valid amount (e.g., +400 or -200)');
      return;
    }

    onAddAudit({
      clientId: client.id,
      amount,
      date: new Date(),
      note: note || undefined,
      attachment: attachment || undefined,
    });

    setAuditInput('');
    setNote('');
    setAttachment(null);
    setAttachmentName('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setAttachment(reader.result as string);
        setAttachmentName(file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAttachment = () => {
    setAttachment(null);
    setAttachmentName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Clients
      </Button>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">{client.fullName}</CardTitle>
              <div className="mt-3 space-y-2 text-gray-600">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <span>{client.phoneNumber}</span>
                </div>
                {client.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>{client.address}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500 mb-1">Current Balance</div>
              <div
                className={cn(
                  "text-4xl font-bold",
                  isPositive ? "text-green-600" : "text-red-600"
                )}
              >
                {isPositive ? '+' : ''}{client.currentBalance.toFixed(2)}
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Audit Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAuditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="auditAmount">
                Amount (use +400 to add, -200 to subtract) *
              </Label>
              <Input
                id="auditAmount"
                value={auditInput}
                onChange={(e) => setAuditInput(e.target.value)}
                placeholder="+400 or -200"
                required
                className="text-lg"
              />
              <p className="text-xs text-gray-500">
                Enter a positive number (e.g., +400) to increase balance, or negative (e.g., -200) to decrease
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="note">Note (Optional)</Label>
              <Textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Reason for this audit..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Attachment (Optional)</Label>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="fileInput"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip className="h-4 w-4 mr-2" />
                  {attachmentName || 'Choose File'}
                </Button>
                {attachment && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={removeAttachment}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <p className="text-xs text-gray-500">
                Upload receipt or proof (Max 5MB, images or PDF)
              </p>
            </div>

            <Button type="submit" className="w-full">
              Submit Audit
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Audit History</CardTitle>
        </CardHeader>
        <CardContent>
          {sortedAudits.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No audit history yet</p>
          ) : (
            <div className="space-y-3">
              {sortedAudits.map((audit) => {
                const isPositiveAudit = audit.amount >= 0;
                return (
                  <div
                    key={audit.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "text-2xl font-bold",
                              isPositiveAudit ? "text-green-600" : "text-red-600"
                            )}
                          >
                            {isPositiveAudit ? '+' : ''}{audit.amount.toFixed(2)}
                          </span>
                          <span className="text-sm text-gray-500">
                            {format(new Date(audit.date), 'PPp')}
                          </span>
                        </div>
                        {audit.note && (
                          <p className="mt-2 text-sm text-gray-700">{audit.note}</p>
                        )}
                        {audit.attachment && (
                          <div className="mt-2">
                            {audit.attachment.startsWith('data:image') ? (
                              <img
                                src={audit.attachment}
                                alt="Audit attachment"
                                className="max-w-xs rounded border border-gray-200 cursor-pointer hover:opacity-90"
                                onClick={() => window.open(audit.attachment, '_blank')}
                              />
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(audit.attachment, '_blank')}
                              >
                                <Paperclip className="h-3 w-3 mr-1" />
                                View Attachment
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
