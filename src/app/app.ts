import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

type AppUserResponseModel = {
  id?: number;          
  username: string;
  password: string;
  status: number;      
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private http = inject(HttpClient);

  protected readonly title = signal('ProjectWebApiClient');
  private readonly baseUrl = 'http://localhost:5262/api/AppUser';

  // READ
  protected appUsers = signal<AppUserResponseModel[]>([]);

  // CREATE
  protected newUsername = signal<string>('');
  protected newPassword = signal<string>('');

  async ngOnInit() {
    await this.refreshList();
  }

  // HTML'de Yenile butonu için protected
  protected async refreshList() {
    this.appUsers.set(await this.getAppUsers());
  }

  protected async getAppUsers(): Promise<AppUserResponseModel[]> {
    try {
      return await lastValueFrom(this.http.get<AppUserResponseModel[]>(this.baseUrl));
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

protected statusText(status: number): string {
  switch (status) {
    case 1:
      return 'Inserted';
    case 2:
      return 'Updated';
    case 3:
      return 'Deleted';
    default:
      return `Unknown (${status})`;
  }
}


  protected onNewUsernameChange(e: Event) {
    this.newUsername.set((e.target as HTMLInputElement).value);
  }

  protected onNewPasswordChange(e: Event) {
    this.newPassword.set((e.target as HTMLInputElement).value);
  }

  protected async addAppUser(event: Event) {
    event.preventDefault();

    const body = {
      username: this.newUsername(),
      password: this.newPassword(),
    };

    try {
      const message = await lastValueFrom(
        this.http.post(this.baseUrl, body, { responseType: 'text' })
      );

      console.log('API mesajı:', message);

      await this.refreshList();

      // reset
      this.newUsername.set('');
      this.newPassword.set('');
    } catch (error) {
      console.log(error);
    }
  }
}
