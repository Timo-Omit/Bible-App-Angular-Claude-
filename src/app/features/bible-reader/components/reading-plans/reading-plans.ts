import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { UserDataService } from '../../../../core/services/user-data.service';
import { ReadingPlan, UserReadingPlan } from '../../../../models';
import { READING_PLANS, getReadingPlanById } from '../../../../models/reading-plans.data';

@Component({
  selector: 'app-reading-plans',
  imports: [CommonModule],
  templateUrl: './reading-plans.html',
  styleUrl: './reading-plans.css',
  standalone: true,
})
export class ReadingPlans implements OnInit, OnDestroy {
  @Output() navigateToChapter = new EventEmitter<{ bibleId: string; bookId: string; chapterId: string }>();
  @Output() closed = new EventEmitter<void>();

  isVisible: boolean = false;
  availablePlans: ReadingPlan[] = READING_PLANS;
  activeUserPlans: UserReadingPlan[] = [];
  selectedPlan: ReadingPlan | null = null;
  viewMode: 'list' | 'detail' | 'progress' = 'list';
  activePlanProgress: UserReadingPlan | null = null;

  private destroy$ = new Subject<void>();

  constructor(private userDataService: UserDataService) {}

  ngOnInit(): void {
    this.userDataService.readingPlans$
      .pipe(takeUntil(this.destroy$))
      .subscribe(plans => {
        this.activeUserPlans = plans;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  open(): void {
    this.isVisible = true;
    this.viewMode = 'list';
  }

  close(): void {
    this.isVisible = false;
    this.closed.emit();
  }

  // View available plans
  showPlanDetails(plan: ReadingPlan): void {
    this.selectedPlan = plan;
    this.viewMode = 'detail';
  }

  // Start a new reading plan
  startPlan(plan: ReadingPlan): void {
    const userPlan = this.userDataService.startReadingPlan({
      planId: plan.id,
      planName: plan.name,
      startDate: Date.now(),
      currentDay: 1,
      completedDays: []
    });

    this.showProgress(userPlan);
  }

  // Show progress for an active plan
  showProgress(userPlan: UserReadingPlan): void {
    this.activePlanProgress = userPlan;
    this.selectedPlan = getReadingPlanById(userPlan.planId) || null;
    this.viewMode = 'progress';
  }

  // Mark a day as complete
  completeDay(day: number): void {
    if (this.activePlanProgress) {
      this.userDataService.completeReadingDay(this.activePlanProgress.id, day);
    }
  }

  // Check if user already has this plan active
  isPlanActive(planId: string): boolean {
    return this.activeUserPlans.some(p => p.planId === planId);
  }

  // Get active plan for a given plan ID
  getActivePlan(planId: string): UserReadingPlan | undefined {
    return this.activeUserPlans.find(p => p.planId === planId);
  }

  // Navigate to a specific reading
  goToReading(passage: string): void {
    const parts = passage.split('.');
    if (parts.length >= 2) {
      const bookId = parts[0];
      const chapterId = `${parts[0]}.${parts[1]}`;
      this.navigateToChapter.emit({
        bibleId: 'de4e12af7f28f599-02', // Default to KJV
        bookId,
        chapterId
      });
    }
  }

  // Calculate progress percentage
  getProgressPercent(userPlan: UserReadingPlan): number {
    const plan = getReadingPlanById(userPlan.planId);
    if (!plan) return 0;
    return Math.round((userPlan.completedDays.length / plan.totalDays) * 100);
  }

  // Get current day based on start date
  getCurrentDayNumber(userPlan: UserReadingPlan): number {
    const msPerDay = 24 * 60 * 60 * 1000;
    const daysSinceStart = Math.floor((Date.now() - userPlan.startDate) / msPerDay) + 1;
    const plan = getReadingPlanById(userPlan.planId);
    return Math.min(daysSinceStart, plan?.totalDays || daysSinceStart);
  }

  // Remove a plan
  removePlan(userPlan: UserReadingPlan): void {
    this.userDataService.removeReadingPlan(userPlan.id);
    this.viewMode = 'list';
    this.activePlanProgress = null;
  }

  backToList(): void {
    this.viewMode = 'list';
    this.selectedPlan = null;
    this.activePlanProgress = null;
  }
}
