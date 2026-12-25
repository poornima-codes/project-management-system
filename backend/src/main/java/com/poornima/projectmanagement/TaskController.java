package com.poornima.projectmanagement;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = {"http://localhost:5173"})
public class TaskController {
    private final TaskRepository repository;
    public TaskController(TaskRepository repository) { this.repository = repository; }

    @GetMapping
    public List<Task> list(@RequestParam(required = false) Task.TaskStatus status,
                           @RequestParam(required = false) String q) {
        return repository.search(status, (q == null || q.isBlank()) ? null : q.trim());
    }

    @GetMapping("/{id}")
    public Task get(@PathVariable Long id) { return find(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task create(@Valid @RequestBody Task task) {
        task.setId(null);
        if (task.getPriority() == null) task.setPriority(Task.Priority.MEDIUM);
        if (task.getStatus() == null) task.setStatus(Task.TaskStatus.TODO);
        return repository.save(task);
    }

    @PutMapping("/{id}")
    public Task update(@PathVariable Long id, @Valid @RequestBody Task input) {
        Task task = find(id);
        task.setTitle(input.getTitle());
        task.setDescription(input.getDescription());
        task.setAssignee(input.getAssignee());
        task.setPriority(input.getPriority() == null ? Task.Priority.MEDIUM : input.getPriority());
        task.setStatus(input.getStatus() == null ? Task.TaskStatus.TODO : input.getStatus());
        task.setDueDate(input.getDueDate());
        return repository.save(task);
    }

    @PatchMapping("/{id}/status")
    public Task updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Task task = find(id);
        try { task.setStatus(Task.TaskStatus.valueOf(body.getOrDefault("status", ""))); }
        catch (IllegalArgumentException ex) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status"); }
        return repository.save(task);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { repository.delete(find(id)); }

    private Task find(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
    }
}
