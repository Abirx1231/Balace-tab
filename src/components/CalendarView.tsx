import React, { useMemo, useState } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar';
import type { Event } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar.css';
import type { CalendarEvent, Client } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { X } from 'lucide-react';
import { cn } from '../lib/utils';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface CalendarViewProps {
  events: CalendarEvent[];
  clients: Client[];
  onCreateEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onUpdateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  onDeleteEvent: (id: string) => void;
  onViewAudit?: (auditId: string) => void;
}

interface ExtendedEvent extends Event {
  resource: CalendarEvent;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  clients,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onViewAudit,
}) => {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [_newEventSlot, setNewEventSlot] = useState<{ start: Date; end: Date } | null>(null);

  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventStart, setEventStart] = useState('');
  const [eventEnd, setEventEnd] = useState('');

  const calendarEvents: ExtendedEvent[] = useMemo(
    () =>
      events.map((event) => ({
        title: event.title,
        start: new Date(event.start),
        end: new Date(event.end),
        resource: event,
      })),
    [events]
  );

  const handleSelectSlot = ({ start, end }: { start: Date; end: Date }) => {
    setNewEventSlot({ start, end });
    setEventStart(format(start, "yyyy-MM-dd'T'HH:mm"));
    setEventEnd(format(end, "yyyy-MM-dd'T'HH:mm"));
    setEventTitle('');
    setEventDescription('');
    setShowEventForm(true);
  };

  const handleSelectEvent = (event: ExtendedEvent) => {
    setSelectedEvent(event.resource);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle || !eventStart || !eventEnd) return;

    onCreateEvent({
      title: eventTitle,
      start: new Date(eventStart),
      end: new Date(eventEnd),
      type: 'regular',
      editable: true,
      description: eventDescription || undefined,
    });

    setShowEventForm(false);
    setNewEventSlot(null);
    setEventTitle('');
    setEventDescription('');
  };

  const handleUpdateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !eventTitle || !eventStart || !eventEnd) return;

    onUpdateEvent(selectedEvent.id, {
      title: eventTitle,
      start: new Date(eventStart),
      end: new Date(eventEnd),
      description: eventDescription || undefined,
    });

    setSelectedEvent(null);
    setEventTitle('');
    setEventDescription('');
  };

  const handleDeleteEvent = () => {
    if (selectedEvent && selectedEvent.editable) {
      onDeleteEvent(selectedEvent.id);
      setSelectedEvent(null);
    }
  };

  const eventStyleGetter = (event: ExtendedEvent) => {
    const calendarEvent = event.resource;
    let backgroundColor = '#3b82f6'; // default blue
    let borderColor = '#2563eb';

    if (calendarEvent.type === 'audit') {
      const client = clients.find(c => c.id === calendarEvent.clientId);
      if (client) {
        backgroundColor = client.currentBalance >= 0 ? '#16a34a' : '#dc2626';
        borderColor = client.currentBalance >= 0 ? '#15803d' : '#b91c1c';
      } else {
        backgroundColor = '#6b7280';
        borderColor = '#4b5563';
      }
    }

    return {
      style: {
        backgroundColor,
        borderColor,
        borderWidth: '2px',
        borderStyle: 'solid',
        borderRadius: '4px',
        opacity: calendarEvent.editable ? 1 : 0.9,
        cursor: 'pointer',
      },
    };
  };

  const openEditForm = (event: CalendarEvent) => {
    setEventTitle(event.title);
    setEventDescription(event.description || '');
    setEventStart(format(new Date(event.start), "yyyy-MM-dd'T'HH:mm"));
    setEventEnd(format(new Date(event.end), "yyyy-MM-dd'T'HH:mm"));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[600px]">
            <BigCalendar
              localizer={localizer}
              events={calendarEvents}
              startAccessor="start"
              endAccessor="end"
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
              selectable
              eventPropGetter={eventStyleGetter}
              defaultView="month"
              defaultDate={new Date()}
              views={['month', 'week', 'day', 'agenda']}
              popup
            />
          </div>
        </CardContent>
      </Card>

      {showEventForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Create Event</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setShowEventForm(false);
                    setNewEventSlot(null);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="eventTitle">Title *</Label>
                  <Input
                    id="eventTitle"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    required
                    placeholder="Event title"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="eventStart">Start *</Label>
                  <Input
                    id="eventStart"
                    type="datetime-local"
                    value={eventStart}
                    onChange={(e) => setEventStart(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="eventEnd">End *</Label>
                  <Input
                    id="eventEnd"
                    type="datetime-local"
                    value={eventEnd}
                    onChange={(e) => setEventEnd(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="eventDescription">Description</Label>
                  <Textarea
                    id="eventDescription"
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    placeholder="Event description"
                    rows={3}
                  />
                </div>

                <Button type="submit" className="w-full">
                  Create Event
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Event Details</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedEvent(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{selectedEvent.title}</h3>
                {selectedEvent.description && (
                  <p className="text-gray-600 mt-2">{selectedEvent.description}</p>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-sm text-gray-500">
                  <span className="font-medium">Start:</span>{' '}
                  {format(new Date(selectedEvent.start), 'PPp')}
                </p>
                <p className="text-sm text-gray-500">
                  <span className="font-medium">End:</span>{' '}
                  {format(new Date(selectedEvent.end), 'PPp')}
                </p>
              </div>

              {selectedEvent.type === 'audit' ? (
                <div className={cn(
                  "p-3 rounded-md",
                  "bg-yellow-50 border border-yellow-200"
                )}>
                  <p className="text-sm font-medium text-yellow-800">
                    This is an audit entry and cannot be edited or deleted.
                  </p>
                  {onViewAudit && selectedEvent.auditId && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => onViewAudit(selectedEvent.auditId!)}
                    >
                      View Audit Details
                    </Button>
                  )}
                </div>
              ) : selectedEvent.editable ? (
                <div className="space-y-2">
                  {eventTitle ? (
                    <form onSubmit={handleUpdateEvent} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="editEventTitle">Title *</Label>
                        <Input
                          id="editEventTitle"
                          value={eventTitle}
                          onChange={(e) => setEventTitle(e.target.value)}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editEventStart">Start *</Label>
                        <Input
                          id="editEventStart"
                          type="datetime-local"
                          value={eventStart}
                          onChange={(e) => setEventStart(e.target.value)}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editEventEnd">End *</Label>
                        <Input
                          id="editEventEnd"
                          type="datetime-local"
                          value={eventEnd}
                          onChange={(e) => setEventEnd(e.target.value)}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editEventDescription">Description</Label>
                        <Textarea
                          id="editEventDescription"
                          value={eventDescription}
                          onChange={(e) => setEventDescription(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button type="submit" className="flex-1">
                          Update
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          onClick={handleDeleteEvent}
                        >
                          Delete
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <Button onClick={() => openEditForm(selectedEvent)}>
                      Edit Event
                    </Button>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
