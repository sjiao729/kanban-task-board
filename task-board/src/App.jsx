import { useCallback, useEffect, useRef, useState } from 'react';
import Board from './components/Board';
import BoardSkeleton from './components/BoardSkeleton';
import EmptyBoardMessage from './components/EmptyBoardMessage';
import FilterBar from './components/FilterBar';
import LoadError from './components/LoadError';
import NewTaskForm from './components/NewTaskForm';
import TeamPanel from './components/TeamPanel';
import Toast from './components/Toast';
import { ensureGuestSession } from './guestSession';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import {
    fetchTasks,
    createTask,
    updateTaskStatus,
    setTaskAssignees,
    deleteTask,
} from './tasksApi';
import { fetchMembers, createMember, deleteMember } from './membersApi';

const EMPTY_FILTERS = { search: '', priority: '', assignee: '' };

function buildFilterKey(search, priority, assignee)
{
    return JSON.stringify([search.trim(), priority, assignee]);
}

function App()
{
    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [membersReady, setMembersReady] = useState(false);
    const [tasksReady, setTasksReady] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [membersRetryKey, setMembersRetryKey] = useState(0);
    const [loadError, setLoadError] = useState(null);
    const [toast, setToast] = useState(null);
    const hasLoadedTasksRef = useRef(false);
    const [tasksFilterKey, setTasksFilterKey] = useState(null);

    const debouncedSearch = useDebouncedValue(filters.search, 300);
    const hasActiveFilters =
        filters.search.trim() !== '' ||
        filters.priority !== '' ||
        filters.assignee !== '';
    const loading = !membersReady || !tasksReady;

    const currentFilterKey = buildFilterKey(
        filters.search,
        filters.priority,
        filters.assignee
    );
    const resultsAreStale = tasksFilterKey !== currentFilterKey;
    const awaitingResults = tasks.length === 0 && (refreshing || resultsAreStale);

    const notifyError = useCallback((message) =>
    {
        setToast({ id: Date.now(), message });
    }, []);

    const dismissToast = useCallback(() =>
    {
        setToast(null);
    }, []);

    useEffect(() =>
    {
        let cancelled = false;

        async function loadMembers()
        {
            try
            {
                await ensureGuestSession();
                const data = await fetchMembers();
                if (!cancelled)
                {
                    setMembers(data);
                }
            }
            catch (err)
            {
                if (!cancelled)
                {
                    setLoadError(err.message);
                }
            }
            finally
            {
                if (!cancelled)
                {
                    setMembersReady(true);
                }
            }
        }

        loadMembers();
        return () =>
        {
            cancelled = true;
        };
    }, [membersRetryKey]);

    useEffect(() =>
    {
        let cancelled = false;

        async function loadTasks()
        {

          const requestKey = buildFilterKey(
              debouncedSearch,
              filters.priority,
              filters.assignee
          );
          setRefreshing(true);
          try
          {
              await ensureGuestSession();
              const data = await fetchTasks({
                  search: debouncedSearch,
                  priority: filters.priority,
                  assignee: filters.assignee,
              });
              if (!cancelled)
              {
                  setTasks(data);
                  hasLoadedTasksRef.current = true;
              }
          }
          catch (err)
          {
              if (!cancelled)
              {
                  if (hasLoadedTasksRef.current)
                  {
                      notifyError(`Could not update the board: ${err.message}`);
                  }
                  else
                  {
                      setLoadError(err.message);
                  }
              }
          }
          finally
          {
              if (!cancelled)
              {
                  setRefreshing(false);
                  setTasksReady(true);
                  setTasksFilterKey(requestKey);
              }
          }
        }

        loadTasks();
        return () =>
        {
            cancelled = true;
        };
    }, [
        debouncedSearch,
        filters.priority,
        filters.assignee,
        refreshKey,
        notifyError,
    ]);

    const updateFilters = (changes) =>
    {
        setFilters((prev) => ({ ...prev, ...changes }));
    };

    const clearFilters = () =>
    {
        setFilters(EMPTY_FILTERS);
    };

    const refreshTasks = () =>
    {
        setRefreshKey((key) => key + 1);
    };

    const retryLoad = () =>
    {
        setLoadError(null);
        setMembersReady(false);
        setTasksReady(false);
        setMembersRetryKey((key) => key + 1);
        setRefreshKey((key) => key + 1);
    };

    const addTask = async (fields) =>
    {
        try
        {
            const created = await createTask(fields);
            if (hasActiveFilters)
            {
                refreshTasks();
            }
            else
            {
                setTasks((prev) => [...prev, created]);
            }
            return true;
        }
        catch (err)
        {
            notifyError(`Could not add task: ${err.message}`);
            return false;
        }
    };

    const moveTask = async (taskId, newStatus) =>
    {
        const task = tasks.find((t) => t.id === taskId);
        if (!task || task.status === newStatus)
        {
            return;
        }

        const previousStatus = task.status;

        setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
        );

        try
        {
            await updateTaskStatus(taskId, newStatus);
        }
        catch (err)
        {
            setTasks((prev) =>
                prev.map((t) =>
                    t.id === taskId ? { ...t, status: previousStatus } : t
                )
            );
            notifyError(`Could not move task: ${err.message}`);
        }
    };

    const changeAssignees = async (taskId, memberIds) =>
    {
        const task = tasks.find((t) => t.id === taskId);
        if (!task)
        {
            return;
        }

        const previousIds = task.assignee_ids;

        setTasks((prev) =>
            prev.map((t) =>
                t.id === taskId ? { ...t, assignee_ids: memberIds } : t
            )
        );

        try
        {
            await setTaskAssignees(taskId, memberIds);
            if (filters.assignee)
            {
                refreshTasks();
            }
        }
        catch (err)
        {
            setTasks((prev) =>
                prev.map((t) =>
                    t.id === taskId ? { ...t, assignee_ids: previousIds } : t
                )
            );
            notifyError(`Could not update assignees: ${err.message}`);
        }
    };

    const addMember = async (fields) =>
    {
        try
        {
            const created = await createMember(fields);
            setMembers((prev) => [...prev, created]);
            return true;
        }
        catch (err)
        {
            notifyError(`Could not add team member: ${err.message}`);
            return false;
        }
    };

    const removeMember = async (memberId) =>
    {
        try
        {
            await deleteMember(memberId);
            setMembers((prev) => prev.filter((m) => m.id !== memberId));
            setTasks((prev) =>
                prev.map((t) => ({
                    ...t,
                    assignee_ids: t.assignee_ids.filter((id) => id !== memberId),
                }))
            );
            if (filters.assignee === memberId)
            {
                updateFilters({ assignee: '' });
            }
        }
        catch (err)
        {
            notifyError(`Could not remove team member: ${err.message}`);
        }
    };

    const removeTask = async (taskId) =>
    {
        try
        {
            await deleteTask(taskId);
            setTasks((prev) => prev.filter((t) => t.id !== taskId));
        }
        catch (err)
        {
            notifyError(`Could not delete task: ${err.message}`);
        }
    };

    let boardArea;
    if (loadError)
    {
        boardArea = <LoadError message={loadError} onRetry={retryLoad} />;
    }
    else if (loading)
    {
        boardArea = <BoardSkeleton />;
    }
    else if (loading || awaitingResults)
    {
        boardArea = <BoardSkeleton />;
    }
    else
    {
        boardArea = (
            <>
                {hasActiveFilters && !refreshing && tasks.length === 0 && (
                    <p className="mb-4 rounded-lg border border-dashed border-line bg-surface/60 px-4 py-3 text-sm text-ink-muted">
                        No tasks match your filters.
                    </p>
                )}
                <Board
                    tasks={tasks}
                    members={members}
                    onMoveTask={moveTask}
                    onChangeAssignees={changeAssignees}
                    onDeleteTask={removeTask}
                />
                {!hasActiveFilters && tasks.length === 0 && (
                    <EmptyBoardMessage />
                )}
            </>
        );
    }

    return (
      <div className="flex min-h-dvh flex-col md:h-dvh">
          <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 bg-accent px-6 py-3 text-surface">
              <h1 className="text-lg font-semibold tracking-tight">
                  Task Board
              </h1>
              <FilterBar
                  filters={filters}
                  members={members}
                  hasActiveFilters={hasActiveFilters}
                  refreshing={refreshing}
                  matchCount={tasks.length}
                  onChange={updateFilters}
                  onClear={clearFilters}
              />
          </header>

          <div className="flex flex-1 flex-col md:min-h-0 md:flex-row">
              <aside className="shrink-0 space-y-8 border-line bg-surface p-5 max-md:border-b md:w-80 md:overflow-y-auto md:border-r">
                  <TeamPanel
                      members={members}
                      onAddMember={addMember}
                      onRemoveMember={removeMember}
                  />
                  <section>
                      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                          New task
                      </h2>
                      <NewTaskForm members={members} onAddTask={addTask} />
                  </section>
              </aside>

              <main className="relative min-w-0 flex-1 p-6 md:overflow-auto">
                  {boardArea}
              </main>
          </div>

          {toast && (
              <Toast
                  key={toast.id}
                  message={toast.message}
                  onDismiss={dismissToast}
              />
          )}
      </div>
    );
}

export default App;