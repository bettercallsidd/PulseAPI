import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApiManagement } from './api-management';

describe('ApiManagement', () => {
  let component: ApiManagement;
  let fixture: ComponentFixture<ApiManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApiManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(ApiManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
