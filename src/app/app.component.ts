import { Component, OnInit, signal, Signal } from '@angular/core';
import { ITask } from './models/task.model';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [FormsModule,CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit{
   taskList = signal<ITask []>([]);
   taskName:string = "";
   filteredTaskList = signal<ITask []>([]);
   isFilterRecordPresent = signal<boolean>(true);

   ngOnInit(): void {
     const localData = localStorage.getItem('taskList');
     if(localData != null) {
      const parsedData = JSON.parse(localData);
      this.taskList.set(parsedData);
      this.filteredTaskList.set(parsedData);
     };
   }

   addTask(){
    if(!this.taskName.trim()) return;
    const taskObj:ITask = {
      taskName:this.taskName,
      taskStatus:'New'
    };

    this.taskList.update(oldList => ([...oldList,taskObj]));
    this.filteredTaskList.set(this.taskList())
    localStorage.setItem('taskList',JSON.stringify(this.taskList()));
    this.taskName = "";
   }

   onTextChange() {
    const filterData = this.taskList().filter(m=>m.taskName.toLocaleLowerCase().startsWith(this.taskName.toLocaleLowerCase()));
    if(filterData.length != 0) {
      this.isFilterRecordPresent.set(true);
      this.filteredTaskList.set(filterData);
    } else {
      this.isFilterRecordPresent.set(false);
    }
   }

   onStatusFilter(event:any){
    const status = event.target.value;
    if(status == "All") {
      this.isFilterRecordPresent.set(true);
      const localData = this.taskList();
      this.filteredTaskList.set(localData);
    } else {
      const filterData = this.taskList().filter(m=>m.taskStatus.startsWith(status));
      if(filterData.length != 0) {
        this.isFilterRecordPresent.set(true);
        this.filteredTaskList.set(filterData);
      } else {
        this.isFilterRecordPresent.set(false);
      }
    }
   }

   updateTaskStatus(task:ITask,newStatus:string) {
    // update status di array

    this.taskList.update(oldList=> {
      return oldList.map(t=>
        t.taskName === task.taskName ? {...t,taskStatus:newStatus} : t
      );
    });

    // refresh filteredtasklist biar langsung keliatan
    this.filteredTaskList.set(this.taskList());

    // simpan ke localstroage
    localStorage.setItem('taskList',JSON.stringify(this.taskList()));
   }

   deleteTask(task:ITask) {
    const isDelete = confirm(`Yakin ingin menghapus tugas ${task.taskName} ?`)
    if(isDelete) {
      this.taskList.update(oldList=>oldList.filter(t=> t.taskName !== task.taskName));

      // update filteredTaskList biar langsung keliatan di UI
      this.filteredTaskList.set(this.taskList());
  
      // simpan lagi ke local storage
      localStorage.setItem('taskList',JSON.stringify(this.taskList()));
    }
   }

}
