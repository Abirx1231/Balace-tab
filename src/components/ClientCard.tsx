import React from 'react';
import type { Client } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Phone, MapPin, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { Button } from './ui/button';

interface ClientCardProps {
  client: Client;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
}

export const ClientCard: React.FC<ClientCardProps> = ({ client, onDelete, onSelect }) => {
  const isPositive = client.currentBalance >= 0;

  return (
    <Card
      className="hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => onSelect(client.id)}
    >
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-xl">{client.fullName}</CardTitle>
            <CardDescription className="mt-2 space-y-1">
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
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(client.id);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-sm text-gray-500">Current Balance:</span>
          <span
            className={cn(
              "text-2xl font-bold",
              isPositive ? "text-green-600" : "text-red-600"
            )}
          >
            {isPositive ? '+' : ''}{client.currentBalance.toFixed(2)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};
