import { useState, useEffect } from 'react';
import type { Client, AuditEntry, CalendarEvent } from './types';
import { storageService } from './services/storage';
import { ClientCard } from './components/ClientCard';
import { ClientForm } from './components/ClientForm';
import { ClientDetail } from './components/ClientDetail';
import { CalendarView } from './components/CalendarView';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Button } from './components/ui/button';
import { Plus } from 'lucide-react';
import { SpeedInsights } from '@vercel/speed-insights/react';

type View = 'clients' | 'client-detail' | 'calendar';

function App() {
  const [clients, setClients] = useState<Client[]>([]);
  const [audits, setAudits] = useState<AuditEntry[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [currentView, setCurrentView] = useState<View>('clients');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [showAddClientForm, setShowAddClientForm] = useState(false);
  const [mainTab, setMainTab] = useState('clients');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [clientsData, auditsData, eventsData] = await Promise.all([
        Promise.resolve(storageService.getClients()),
        Promise.resolve(storageService.getAudits()),
        Promise.resolve(storageService.getCalendarEvents()),
      ]);
      setClients(clientsData);
      setAudits(auditsData);
      setCalendarEvents(eventsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddClient = async (clientData: {
    fullName: string;
    phoneNumber: string;
    address?: string;
    currentBalance: number;
  }) => {
    try {
      await Promise.resolve(storageService.createClient(clientData));
      await loadData();
      setShowAddClientForm(false);
    } catch (error) {
      console.error('Error adding client:', error);
      alert('Failed to add client');
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this client? All associated audits will also be deleted.')) {
      try {
        await Promise.resolve(storageService.deleteClient(id));
        await loadData();
      } catch (error) {
        console.error('Error deleting client:', error);
        alert('Failed to delete client');
      }
    }
  };

  const handleSelectClient = (id: string) => {
    setSelectedClientId(id);
    setCurrentView('client-detail');
  };

  const handleAddAudit = async (auditData: {
    clientId: string;
    amount: number;
    date: Date;
    note?: string;
    attachment?: string;
  }) => {
    try {
      await Promise.resolve(storageService.createAudit(auditData));
      await loadData();
    } catch (error) {
      console.error('Error adding audit:', error);
      alert('Failed to add audit');
    }
  };

  const handleCreateCalendarEvent = async (eventData: Omit<CalendarEvent, 'id'>) => {
    try {
      await Promise.resolve(storageService.createCalendarEvent(eventData));
      await loadData();
    } catch (error) {
      console.error('Error creating calendar event:', error);
      alert('Failed to create event');
    }
  };

  const handleUpdateCalendarEvent = async (id: string, updates: Partial<CalendarEvent>) => {
    try {
      await Promise.resolve(storageService.updateCalendarEvent(id, updates));
      await loadData();
    } catch (error) {
      console.error('Error updating calendar event:', error);
      alert('Failed to update event');
    }
  };

  const handleDeleteCalendarEvent = async (id: string) => {
    try {
      await Promise.resolve(storageService.deleteCalendarEvent(id));
      await loadData();
    } catch (error) {
      console.error('Error deleting calendar event:', error);
      alert('Failed to delete event');
    }
  };

  const selectedClient = selectedClientId
    ? clients.find((c) => c.id === selectedClientId)
    : null;

  const selectedClientAudits = selectedClientId
    ? audits.filter((a) => a.clientId === selectedClientId)
    : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Balance Tab</h1>
          <p className="text-gray-600 mt-1">Smart client balance management system</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading...</p>
            </div>
          </div>
        ) : (
        <Tabs value={mainTab} onValueChange={setMainTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="clients">Clients</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
          </TabsList>

          <TabsContent value="clients">
            {currentView === 'clients' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-semibold text-gray-900">
                    {clients.length} {clients.length === 1 ? 'Client' : 'Clients'}
                  </h2>
                  <Button onClick={() => setShowAddClientForm(!showAddClientForm)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Client
                  </Button>
                </div>

                {showAddClientForm && (
                  <ClientForm
                    onSubmit={handleAddClient}
                    onCancel={() => setShowAddClientForm(false)}
                  />
                )}

                {clients.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No clients yet</p>
                    <p className="text-gray-400 mt-2">Add your first client to get started</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {clients.map((client) => (
                      <ClientCard
                        key={client.id}
                        client={client}
                        onDelete={handleDeleteClient}
                        onSelect={handleSelectClient}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {currentView === 'client-detail' && selectedClient && (
              <ClientDetail
                client={selectedClient}
                audits={selectedClientAudits}
                onAddAudit={handleAddAudit}
                onBack={() => setCurrentView('clients')}
              />
            )}
          </TabsContent>

          <TabsContent value="calendar">
            <CalendarView
              events={calendarEvents}
              clients={clients}
              onCreateEvent={handleCreateCalendarEvent}
              onUpdateEvent={handleUpdateCalendarEvent}
              onDeleteEvent={handleDeleteCalendarEvent}
              onViewAudit={(auditId) => {
                const audit = audits.find(a => a.id === auditId);
                if (audit) {
                  setSelectedClientId(audit.clientId);
                  setMainTab('clients');
                  setCurrentView('client-detail');
                }
              }}
            />
          </TabsContent>
        </Tabs>
        )}
      </main>
      <SpeedInsights />
    </div>
  );
}

export default App;
