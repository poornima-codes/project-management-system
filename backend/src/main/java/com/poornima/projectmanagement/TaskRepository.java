package com.poornima.projectmanagement;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    @Query("select t from Task t where (:status is null or t.status = :status) and (:q is null or lower(t.title) like lower(concat('%', :q, '%')) or lower(coalesce(t.description, '')) like lower(concat('%', :q, '%')) or lower(coalesce(t.assignee, '')) like lower(concat('%', :q, '%'))) order by t.id desc")
    List<Task> search(@Param("status") Task.TaskStatus status, @Param("q") String query);
}
