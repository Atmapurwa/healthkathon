'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Bell, BellOff } from 'lucide-react';
import { NotificationService } from '@/lib/services/notification.service';

export function NotificationOnboarding() {
  const [showDialog, setShowDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Cek apakah perlu show onboarding
    const shouldShow =
      NotificationService.isSupported() &&
      !NotificationService.hasBeenAsked() &&
      NotificationService.getPermissionStatus() === 'default';

    if (shouldShow) {
      // Delay 1 detik agar tidak terlalu abrupt
      const timer = setTimeout(() => {
        setShowDialog(true);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, []);

  const handleAllow = async () => {
    setIsLoading(true);
    try {
      const permission = await NotificationService.requestPermission();
      
      if (permission === 'granted') {
        // Show test notification
        await NotificationService.showNotification(
          '🎉 Notifikasi Berhasil Diaktifkan!',
          {
            body: 'Anda akan menerima pengingat untuk minum obat tepat waktu.',
          }
        );
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
    } finally {
      setIsLoading(false);
      setShowDialog(false);
    }
  };

  const handleSkip = () => {
    NotificationService.markAsAsked();
    setShowDialog(false);
  };

  if (!showDialog) return null;

  return (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Bell className="h-8 w-8 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl">
            Aktifkan Notifikasi
          </DialogTitle>
          <DialogDescription className="text-center">
            Izinkan <span className="font-semibold text-primary">InHealth</span>{' '}
            mengirimkan notifikasi untuk mengingatkan Anda minum obat tepat
            waktu.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-4">
          <div className="flex items-start gap-3 rounded-lg border p-3">
            <Bell className="mt-0.5 h-5 w-5 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-medium">Reminder Tepat Waktu</p>
              <p className="text-xs text-muted-foreground">
                Dapatkan pengingat otomatis sesuai jadwal obat Anda
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border p-3">
            <Bell className="mt-0.5 h-5 w-5 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-medium">Tidak Ada Email</p>
              <p className="text-xs text-muted-foreground">
                Notifikasi langsung ke desktop, tidak spam email
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border p-3">
            <BellOff className="mt-0.5 h-5 w-5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm font-medium">Bisa Dimatikan Kapan Saja</p>
              <p className="text-xs text-muted-foreground">
                Anda dapat menonaktifkan notifikasi di pengaturan browser
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            onClick={handleAllow}
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            <Bell className="mr-2 h-4 w-4" />
            Izinkan Notifikasi
          </Button>
          <Button
            onClick={handleSkip}
            variant="ghost"
            disabled={isLoading}
            className="w-full"
          >
            Lewati untuk Sekarang
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
