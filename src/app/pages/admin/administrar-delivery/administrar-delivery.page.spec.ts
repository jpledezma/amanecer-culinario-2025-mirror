import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdministrarDeliveryPage } from './administrar-delivery.page';

describe('AdministrarDeliveryPage', () => {
  let component: AdministrarDeliveryPage;
  let fixture: ComponentFixture<AdministrarDeliveryPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AdministrarDeliveryPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
