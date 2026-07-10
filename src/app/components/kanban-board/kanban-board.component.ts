import {Component, inject, computed, ChangeDetectionStrategy} from '@angular/core';
import {KanbanStoreService} from '../../services/kanban-store.service';
import {ColumnStatus, KanbanCard, KanbanColumn} from '../../models/kanban.model';
import {CdkDragDrop} from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-kanban-board',
  templateUrl: './kanban-board.component.html',
  styleUrls: ['./kanban-board.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KanbanBoardComponent {
  private readonly kanbanStoreService = inject(KanbanStoreService);

  protected readonly columns: KanbanColumn[] = [
    {id: 'idea', title: 'Idea', color: '#e9a97e'},
    {id: 'todo', title: 'To do', color: '#d46b6b'},
    {id: 'in-progress', title: 'In process', color: '#7cbbe6'},
    {id: 'done', title: 'Done', color: '#8ac653'}
  ];

  protected readonly ideaCards = computed(() => this.kanbanStoreService.cardsSignal().filter(c => c.status === 'idea'));
  protected readonly todoCards = computed(() => this.kanbanStoreService.cardsSignal().filter(c => c.status === 'todo'));
  protected readonly inProgressCards = computed(() => this.kanbanStoreService.cardsSignal().filter(c => c.status === 'in-progress'));
  protected readonly doneCards = computed(() => this.kanbanStoreService.cardsSignal().filter(c => c.status === 'done'));

  protected getCardsByStatus(status: ColumnStatus): KanbanCard[] {
    switch (status) {
      case 'idea': return this.ideaCards();
      case 'todo': return this.todoCards();
      case 'in-progress': return this.inProgressCards();
      case 'done': return this.doneCards();
    }
  }

  protected onDrop(event: CdkDragDrop<KanbanCard[]>, targetStatus: ColumnStatus): void {
    if (event.previousContainer === event.container) {
      return;
    }
    const draggedCard = event.previousContainer.data[event.previousIndex];
    this.kanbanStoreService.updateCardStatus(draggedCard.id, targetStatus);
  }

  protected onAddCard(status: ColumnStatus): void {
    const title = prompt('Введите название задачи:');
    if (!title || !title.trim()) {
      return;
    }

    const description = prompt('Введите описание задачи (необязательно):') || '';
    this.kanbanStoreService.addCard(title.trim(), description.trim(), status);
  }

  protected onEditCard(card: KanbanCard): void {
    const newTitle = prompt('Редактировать название задачи:', card.title);
    if (!newTitle || !newTitle.trim()) {
      return;
    }

    const newDescription = prompt('Редактировать описание задачи:', card.description || '') || '';
    this.kanbanStoreService.updateCard(card.id, newTitle.trim(), newDescription.trim());
  }

  protected onDeleteCard(id: string): void {
    if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
      this.kanbanStoreService.deleteCard(id);
    }
  }
}