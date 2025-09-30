import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashComponent } from './components/splash/splash.component';
import { PushNotificationsService } from './services/push-notifications';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, SplashComponent],
})
export class AppComponent {
  showSplashComponent = true;
  pushNotificationService = inject(PushNotificationsService);

  constructor() {
    this.configureStatusBar();
    setTimeout(() => {
      this.showSplashComponent = false;
      this.pushNotificationService.registrarNotificaciones();
    }, 4000);
  }

  async configureStatusBar() {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: '#000000' });
    await StatusBar.setStyle({ style: Style.Dark });
  }
}
