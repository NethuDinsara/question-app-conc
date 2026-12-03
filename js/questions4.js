/* Mock papers 1–3 (2026 practice), same format as the 2023-24 in-class test.
   Section A: Q1–Q4 theory (10 each). Section B: Q5–Q8 theory + coding (15 each). */
window.CP = window.CP || {};
CP.questions = CP.questions || [];
const M1 = 'Mock paper 1', M2 = 'Mock paper 2', M3 = 'Mock paper 3';

CP.questions.push(
/* ======================= MOCK PAPER 1 ======================= */
{ id:'m1-1', topic:'basics', kind:'theory', marks:10, source:M1,
  q:`Explain each of the following, with a short example. (2 marks each)<br>(a) Process vs thread (b) Context switching (c) Race condition (d) Starvation (e) Monitor`,
  answer:`<p><b>(a)</b> A process is a program in execution with its own private memory; a thread is a lightweight unit of execution inside a process that shares the process heap but has its own stack. Example: Chrome (process) with a download thread and a UI thread.</p>
<p><b>(b)</b> Saving the state (registers, program counter) of the running thread and loading another thread’s state so it can run; pure overhead, cheaper between threads than processes.</p>
<p><b>(c)</b> Threads access shared data without synchronization and the result depends on timing, e.g. two threads doing [[count++]] lose an update.</p>
<p><b>(d)</b> A thread is repeatedly denied a resource/CPU while others proceed, e.g. under an unfair lock or low priority; fixed with fair locks.</p>
<p><b>(e)</b> Shared data + its operations where only one thread is active inside at a time, with condition waiting (wait/notify). In Java every object is a monitor via synchronized.</p>`,
  points:['Process: own memory','Thread: shares heap, own stack, lightweight','Context switch: save/restore state','Context switch: overhead / thread vs process','Race: unsynchronized shared data','Race: timing-dependent result + example','Starvation: repeatedly denied','Starvation: cause / fairness fix','Monitor: one thread inside (mutual exclusion)','Monitor: condition waiting / Java synchronized']},

{ id:'m1-2', topic:'create', kind:'theory', marks:10, source:M1,
  q:`(a) Describe THREE ways to create a thread in Java and give a short code fragment for each. [6 marks]<br>(b) What does this program print, and why? Explain the role of join(). [4 marks]<pre>Thread t = new Thread(() -> System.out.println("A: " + Thread.currentThread().getName()), "Worker");
t.run();
t.start();
t.join();
System.out.println("B: done");</pre>`,
  answer:`<p><b>(a)</b> Extend Thread and override run(); implement Runnable and pass it to new Thread(...) (preferred – Java has single inheritance, task separated from thread); lambda [[new Thread(() -> ..., "name")]]; (also anonymous class, Callable + ExecutorService). Each started with start().</p>
<p><b>(b)</b> Prints <b>A: main</b>, then <b>A: Worker</b>, then <b>B: done</b>. run() is a normal call on the main thread; start() creates the Worker thread which calls run(); join() makes main wait until Worker finishes, so “B: done” is always last.</p>`,
  code:`class MyThread extends Thread {
    public void run() { System.out.println("extends Thread"); }
}
class MyTask implements Runnable {
    public void run() { System.out.println("implements Runnable"); }
}
new MyThread().start();
new Thread(new MyTask(), "T2").start();
new Thread(() -> System.out.println("lambda"), "T3").start();`,
  points:['Extend Thread + code','Implement Runnable + code','Lambda / anonymous class + code','Why Runnable is preferred','Output line order correct','run() runs on main / start() new thread','join() makes main wait']},

{ id:'m1-3', topic:'waitnotify', kind:'theory', marks:10, source:M1,
  q:`(a) Explain wait(), notify() and notifyAll(), including what happens to the monitor lock. [6 marks]<br>(b) Explain why the waiting condition must be checked in a while loop rather than an if statement, giving a scenario with two consumers. [4 marks]`,
  answer:`<p><b>(a)</b> All are Object methods called while holding the object’s lock (else IllegalMonitorStateException). wait(): releases the lock and the thread WAITs in the object’s wait set until notified, then re-acquires the lock before continuing. notify(): wakes one arbitrary waiting thread; the lock is released only when the notifier leaves synchronized. notifyAll(): wakes all waiting threads; they compete for the lock and re-check.</p>
<p><b>(b)</b> A woken thread may find the condition still false: spurious wakeups, or with notifyAll two consumers wake for one item – consumer 1 takes it, consumer 2 then gets the lock. With [[if]] consumer 2 would remove from an empty buffer; [[while]] re-checks and waits again.</p>`,
  points:['Need to hold the lock / IllegalMonitorStateException','wait releases lock and waits in wait set','wait re-acquires lock before returning','notify wakes one arbitrary thread','notifyAll wakes all, they compete','Lock released only after notifier leaves','Spurious wakeup','Two-consumer scenario','while re-checks / if would corrupt']},

{ id:'m1-4', topic:'custompool', kind:'theory', marks:10, source:M1,
  q:`(a) Compare shutdown(), shutdownNow() and awaitTermination(). What happens if none is called? [4 marks]<br>(b) A pool is created with <code>new ThreadPoolExecutor(1, 3, 10, TimeUnit.SECONDS, new ArrayBlockingQueue&lt;&gt;(2))</code> (default policy). Seven long tasks are submitted at once in a loop with no try/catch. Trace what happens to each task and explain what the program does at task 6. [6 marks]`,
  answer:`<p><b>(a)</b> shutdown(): no new tasks, already submitted ones finish, returns immediately. shutdownNow(): interrupts running tasks and returns the list of tasks never started. awaitTermination(t, unit): blocks the caller until all tasks finish or the timeout, returns boolean. If none is called the non-daemon pool threads stay alive and the JVM never exits.</p>
<p><b>(b)</b> T1 → core thread 1. T2, T3 → queue (full). T4, T5 → extra threads 2 and 3 (max). T6 → queue full and max reached → <b>AbortPolicy</b> throws RejectedExecutionException; with no try/catch the exception leaves the loop, so <b>T7 is never submitted</b> (main ends with the exception while T1–T5 still run). Capacity = 3 + 2 = 5.</p>`,
  points:['shutdown behaviour','shutdownNow behaviour + returns list','awaitTermination blocks with timeout','No shutdown → JVM keeps running','T1 core thread','T2–T3 queued','T4–T5 extra threads','T6 rejected – AbortPolicy exception','T7 never submitted (loop stops)']},

{ id:'m1-5', topic:'waitnotify', kind:'code', marks:15, source:M1,
  q:`A bakery has a display tray that holds ONE loaf at a time. A Baker thread bakes 5 loaves (300 ms each) and places each on the tray; a Customer thread buys 5 loaves (500 ms each). The baker waits while the tray is full; the customer waits while it is empty.<br>(a) Write the monitor class <b>BreadTray</b> with putLoaf(String) and takeLoaf() using synchronized, wait() and notifyAll(). [8 marks]<br>(b) Write Baker, Customer and Main. Main must start both threads and wait for them. [5 marks]<br>(c) Why is notifyAll() safer than notify() if a second customer is added? [2 marks]`,
  answer:`<p><b>(c)</b> All threads share one wait set. With notify() a customer might wake the other customer instead of the baker; both customers then wait and the baker is never woken (missed signal). notifyAll() wakes everyone and each re-checks its while condition.</p>`,
  code:`class BreadTray {
    private String loaf;
    private boolean full = false;

    public synchronized void putLoaf(String l) throws InterruptedException {
        while (full) wait();                 // tray full -> baker waits (releases lock)
        loaf = l;
        full = true;
        System.out.println("Baker placed " + l);
        notifyAll();                          // wake the customer
    }

    public synchronized String takeLoaf() throws InterruptedException {
        while (!full) wait();                // tray empty -> customer waits
        full = false;
        System.out.println(Thread.currentThread().getName() + " bought " + loaf);
        notifyAll();                          // wake the baker
        return loaf;
    }
}

class Baker implements Runnable {
    private final BreadTray tray;
    Baker(BreadTray tray) { this.tray = tray; }
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) {
                Thread.sleep(300);
                tray.putLoaf("Loaf-" + i);
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

class Customer implements Runnable {
    private final BreadTray tray;
    Customer(BreadTray tray) { this.tray = tray; }
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) {
                tray.takeLoaf();
                Thread.sleep(500);
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        BreadTray tray = new BreadTray();
        Thread baker = new Thread(new Baker(tray), "Baker");
        Thread customer = new Thread(new Customer(tray), "Customer");
        baker.start();
        customer.start();
        baker.join();
        customer.join();
        System.out.println("Bakery closed");
    }
}`,
  points:['Fields: loaf + boolean flag','putLoaf synchronized','while (full) wait()','set loaf/flag + notifyAll','takeLoaf synchronized with while (!full) wait()','clear flag, notifyAll, return','InterruptedException handled','Baker Runnable 5 loaves + sleep','Customer Runnable 5 takes + sleep','Main: one shared tray, start both','join both','notifyAll vs notify explanation']},

{ id:'m1-6', topic:'sem', kind:'code', marks:15, source:M1,
  q:`A library has 3 group-study rooms. Students who cannot get a room within 2 seconds give up and leave.<br>(a) Explain the fairness option of java.util.concurrent.Semaphore and when you would use it. [3 marks]<br>(b) Write a class <b>StudyRooms</b> with a method useRoom(String student) that uses a Semaphore with 3 permits and tryAcquire with a 2-second timeout, prints whether the student got a room or gave up, uses the room for 1.5 s and releases it correctly. Write Main that starts 7 student threads. [9 marks]<br>(c) Explain the difference between a counting and a binary semaphore using this scenario. [3 marks]`,
  answer:`<p><b>(a)</b> new Semaphore(n, true) gives permits in FIFO order of arrival – no starvation, predictable, a little slower. The default (unfair) lets a newly arriving thread barge ahead – higher throughput, but a student could keep losing. Use fair when every student must eventually be served.</p>
<p><b>(c)</b> Counting (3 permits) lets up to 3 students in at once – one per room. A binary semaphore (1 permit) would model a single room, i.e. mutual exclusion – only one student at a time.</p>`,
  code:`import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

class StudyRooms {
    private final Semaphore rooms = new Semaphore(3, true);

    public void useRoom(String student) {
        boolean got = false;
        try {
            got = rooms.tryAcquire(2, TimeUnit.SECONDS);
            if (!got) {
                System.out.println(student + " gave up - no room in 2 s");
                return;
            }
            System.out.println(student + " got a room, free now: " + rooms.availablePermits());
            Thread.sleep(1500);
            System.out.println(student + " leaves the room");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            if (got) rooms.release();          // release only what we acquired
        }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        StudyRooms library = new StudyRooms();
        Thread[] students = new Thread[7];
        for (int i = 0; i < students.length; i++) {
            String name = "Student-" + (i + 1);
            students[i] = new Thread(() -> library.useRoom(name), name);
            students[i].start();
        }
        for (Thread s : students) s.join();
    }
}`,
  points:['Fair = FIFO / no starvation','Unfair = barging, faster','When to use fair','Semaphore(3) (fair)','tryAcquire(2, SECONDS)','Gave-up branch when false','Use room (sleep) with prints','release in finally only if acquired','InterruptedException handled','Main starts 7 threads sharing one StudyRooms','Counting = up to 3 at once','Binary = one room / mutual exclusion']},

{ id:'m1-7', topic:'coord', kind:'code', marks:15, source:M1,
  q:`Three cyclists ride 3 laps. At the end of each lap every cyclist must wait until all three have finished the lap; then a message “Lap n complete” is printed once and they continue.<br>(a) Compare CountDownLatch and CyclicBarrier. [4 marks]<br>(b) Write the program using a CyclicBarrier with a barrier action. [8 marks]<br>(c) What is BrokenBarrierException and when is it thrown? [3 marks]`,
  answer:`<p><b>(a)</b> Latch: count decremented by countDown() (callers don’t wait), one or more threads await() until 0; one-shot. Barrier: a fixed number of parties each call await() and wait for each other, then all continue; resets automatically (reusable); optional barrier action run by the last arriving thread.</p>
<p><b>(c)</b> Thrown to threads waiting at a barrier when another party is interrupted or times out while waiting, or the barrier is reset; the barrier becomes broken so nobody waits forever. reset() repairs it.</p>`,
  code:`import java.util.concurrent.BrokenBarrierException;
import java.util.concurrent.CyclicBarrier;

public class Main {
    static int lap = 1;

    public static void main(String[] args) {
        CyclicBarrier barrier = new CyclicBarrier(3,
                () -> System.out.println("--- Lap " + (lap++) + " complete ---"));

        for (int c = 1; c <= 3; c++) {
            int id = c;
            new Thread(() -> {
                try {
                    for (int l = 1; l <= 3; l++) {
                        Thread.sleep(id * 200L);
                        System.out.println("Cyclist " + id + " finished lap " + l);
                        barrier.await();          // wait for the others; barrier resets
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } catch (BrokenBarrierException e) {
                    System.out.println("Race aborted");
                }
            }, "Cyclist-" + c).start();
        }
    }
}`,
  points:['Latch: countDown/await, one-shot','Barrier: parties wait for each other','Barrier reusable / barrier action','Waiters vs workers difference','CyclicBarrier(3, action)','Action prints once per lap','Loop of 3 laps','await() at end of each lap','Catches InterruptedException and BrokenBarrierException','Three threads started','BrokenBarrierException meaning','When thrown (interrupt / timeout / reset)']},

{ id:'m1-8', topic:'collections', kind:'code', marks:15, source:M1,
  q:`An online poll receives 300 votes for three candidates (A, B, C), processed by a pool of 4 threads.<br>(a) Explain why a HashMap with <code>map.put(c, map.get(c) + 1)</code> gives wrong totals with several threads. [3 marks]<br>(b) Write a program that counts votes per candidate in a ConcurrentHashMap and the total votes in an AtomicInteger, using a fixed pool of 4 threads, then prints the results after the pool has finished. [9 marks]<br>(c) When would you use a CopyOnWriteArrayList instead of an ArrayList? [3 marks]`,
  answer:`<p><b>(a)</b> HashMap is not thread-safe (internal structure can be corrupted), and get-then-put is two separate steps: two threads read the same value and both write value+1, so one vote is lost (race condition).</p>
<p><b>(c)</b> When a list is read very often and changed rarely by several threads (e.g. event listeners): each write copies the array, reads need no lock and iterators work on a snapshot, so no ConcurrentModificationException. Not for write-heavy lists.</p>`,
  code:`import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Poll {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<String, Integer> votes = new ConcurrentHashMap<>();
        AtomicInteger total = new AtomicInteger(0);
        String[] candidates = {"A", "B", "C"};

        ExecutorService pool = Executors.newFixedThreadPool(4);
        for (int i = 0; i < 300; i++) {
            String c = candidates[i % 3];
            pool.submit(() -> {
                votes.merge(c, 1, Integer::sum);   // atomic read-modify-write
                total.incrementAndGet();           // atomic counter
            });
        }
        pool.shutdown();
        pool.awaitTermination(10, TimeUnit.SECONDS);

        System.out.println("Votes: " + votes);           // {A=100, B=100, C=100}
        System.out.println("Total: " + total.get());     // 300
    }
}`,
  points:['HashMap not thread-safe','get-then-put race / lost update','ConcurrentHashMap','merge/compute atomic update','AtomicInteger incrementAndGet','Fixed pool of 4','300 submissions','shutdown + awaitTermination before printing','Correct output','COW: read-heavy, rare writes','COW: copy on write / snapshot iterator, no CME']},

/* ======================= MOCK PAPER 2 ======================= */
{ id:'m2-1', topic:'race', kind:'theory', marks:10, source:M2,
  q:`Explain each of the following, with a short example. (2 marks each)<br>(a) Concurrency vs parallelism (b) Atomic operation (c) Livelock (d) Thread-safe class (e) Interference`,
  answer:`<p><b>(a)</b> Concurrency: several tasks in progress over the same period, possibly interleaved on one core. Parallelism: tasks executing at the same instant on different cores.</p>
<p><b>(b)</b> An operation that happens as one indivisible step – no thread sees it half-done, e.g. [[AtomicInteger.incrementAndGet()]] (count++ is not atomic).</p>
<p><b>(c)</b> Threads keep reacting to each other but make no progress, e.g. two threads with tryLock that both back off and retry together; fix with random back-off.</p>
<p><b>(d)</b> A class that behaves correctly when used by many threads without extra synchronization by the caller, e.g. a BankAccount with synchronized methods, ConcurrentHashMap.</p>
<p><b>(e)</b> Interleaved operations on shared data make one thread’s update overwrite another’s (lost update), e.g. the Ornamental Garden turnstile counter.</p>`,
  points:['Concurrency definition','Parallelism definition','Atomic: indivisible','Atomic example (count++ is not)','Livelock: no progress while active','Livelock example/fix','Thread-safe definition','Thread-safe example','Interference definition','Interference example']},

{ id:'m2-2', topic:'sync', kind:'theory', marks:10, source:M2,
  q:`(a) Describe the four ways synchronized can be used and which lock each acquires. [6 marks]<br>(b) Class Counter has <code>public synchronized void inc()</code> and <code>public static synchronized void reset()</code>. Thread T1 is inside c1.inc(). State whether each of the following must wait, and why: (i) T2 calls c1.inc() (ii) T3 calls c2.inc() on another object (iii) T4 calls Counter.reset(). [4 marks]`,
  answer:`<p><b>(a)</b> Synchronized instance method – locks [[this]]. Static synchronized method – locks [[Counter.class]]. Synchronized block [[synchronized(obj)]] – locks the given object (only the critical lines). Static/class block [[synchronized(Counter.class)]] – locks the class object.</p>
<p><b>(b)</b> (i) <b>Waits</b> – same object, same lock (this = c1). (ii) <b>Does not wait</b> – c2 has its own lock. (iii) <b>Does not wait</b> – reset() locks Counter.class, a different lock from c1.</p>`,
  points:['Instance method → this','Static method → Class object','Block → chosen object','Static block → Class object','When to use blocks (smaller critical section)','(i) waits – same lock','(ii) no wait – different object','(iii) no wait – class lock is different']},

{ id:'m2-3', topic:'hazards', kind:'theory', marks:10, source:M2,
  q:`(a) State and explain the four conditions necessary for deadlock. [4 marks]<br>(b) Two philosophers share two forks. Explain why this code can deadlock and rewrite it so that it cannot. [6 marks]<pre>// Philosopher 1                    // Philosopher 2
synchronized (leftFork) {            synchronized (rightFork) {
    synchronized (rightFork) {           synchronized (leftFork) {
        eat();                               eat();
    }                                    }
}                                    }</pre>`,
  answer:`<p><b>(a)</b> Mutual exclusion (a fork has one holder); hold and wait (holding one fork while waiting for another); no preemption (a fork cannot be taken away); circular wait (P1 waits for P2, P2 waits for P1).</p>
<p><b>(b)</b> P1 takes the left fork, P2 takes the right fork; P1 now waits for the right fork and P2 for the left – circular wait, both blocked forever. Fix: <b>lock ordering</b> – both philosophers take the forks in the same global order (e.g. leftFork then rightFork), so the cycle cannot form. (Alternative: tryLock with timeout and release.)</p>`,
  code:`// both philosophers use the SAME order
synchronized (leftFork) {
    synchronized (rightFork) {
        eat();
    }
}`,
  points:['Mutual exclusion','Hold and wait','No preemption','Circular wait','Sequence that causes deadlock','Named as circular wait','Fix: same global order','Correct rewritten code']},

{ id:'m2-4', topic:'virtual', kind:'theory', marks:10, source:M2,
  q:`(a) Compare platform threads and virtual threads (memory, who schedules them, how many). [4 marks]<br>(b) 20 tasks each wait 500 ms for a remote service. Estimate the total time with newFixedThreadPool(4) and with newVirtualThreadPerTaskExecutor(), and explain the difference. [3 marks]<br>(c) What is pinning and how do you avoid it? [3 marks]`,
  answer:`<p><b>(a)</b> Platform: 1:1 with an OS thread, ~1 MB stack, scheduled by the OS, thousands at most. Virtual (Java 21): JVM-managed, tiny heap-stored stack, millions possible, scheduled by the JVM onto a few carrier platform threads.</p>
<p><b>(b)</b> Fixed pool of 4: 20 / 4 = 5 rounds × 500 ms ≈ <b>2500 ms</b>. Virtual: all 20 wait together ≈ <b>500 ms</b> – a blocked virtual thread unmounts, freeing its carrier for others.</p>
<p><b>(c)</b> In Java 21 a virtual thread that blocks inside synchronized (or native code) cannot unmount and holds its carrier – pinning. Avoid by using ReentrantLock around blocking code.</p>`,
  points:['Platform 1:1 OS, heavy','Virtual JVM-managed, lightweight','Scheduling: OS vs JVM on carriers','How many each','Fixed pool ≈ 2500 ms','Virtual ≈ 500 ms','Reason: unmounting while waiting','Pinning definition','Inside synchronized','ReentrantLock fix']},

{ id:'m2-5', topic:'locks', kind:'code', marks:15, source:M2,
  q:`A concert has 5 seats left. 8 customer threads try to book one seat each. A customer waits at most 1 second for the booking system; if it is busy they print “try later”.<br>(a) Give FOUR differences between ReentrantLock and synchronized. [4 marks]<br>(b) Write class <b>BookingSystem</b> with boolean book(String customer) using a fair ReentrantLock and tryLock(1, TimeUnit.SECONDS), and Main starting 8 customers. Seats must never go below 0. [8 marks]<br>(c) What does the fairness flag change and what does it cost? [3 marks]`,
  answer:`<p><b>(a)</b> ReentrantLock: explicit lock()/unlock() (must unlock in finally) vs automatic release; tryLock() and tryLock(timeout); lockInterruptibly(); optional fairness; multiple Condition objects (synchronized has one wait set).</p>
<p><b>(c)</b> new ReentrantLock(true) gives the lock to the longest-waiting thread (FIFO), preventing starvation; it lowers throughput because of queue handling and more context switches.</p>`,
  code:`import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

class BookingSystem {
    private int seats = 5;
    private final ReentrantLock lock = new ReentrantLock(true);   // fair

    public boolean book(String customer) {
        boolean got = false;
        try {
            got = lock.tryLock(1, TimeUnit.SECONDS);
            if (!got) {
                System.out.println(customer + ": system busy, try later");
                return false;
            }
            if (seats > 0) {                     // check and update under the same lock
                seats--;
                System.out.println(customer + " booked. Seats left: " + seats);
                Thread.sleep(100);
                return true;
            }
            System.out.println(customer + ": sold out");
            return false;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        } finally {
            if (got) lock.unlock();
        }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        BookingSystem system = new BookingSystem();
        Thread[] customers = new Thread[8];
        for (int i = 0; i < 8; i++) {
            String name = "Customer-" + (i + 1);
            customers[i] = new Thread(() -> system.book(name), name);
            customers[i].start();
        }
        for (Thread c : customers) c.join();
    }
}`,
  points:['Explicit unlock vs automatic','tryLock / timeout','Interruptible / lockInterruptibly','Fairness / multiple Conditions','Fair ReentrantLock field','tryLock(1, SECONDS)','Busy branch','seats > 0 check then decrement','unlock in finally only if acquired','Main starts 8 threads on one system','Fairness = FIFO, no starvation','Cost = lower throughput']},

{ id:'m2-6', topic:'rw', kind:'code', marks:15, source:M2,
  q:`A stock-price board is read by many trader threads, while one feed thread updates the prices.<br>(a) Explain why ReentrantReadWriteLock suits this better than synchronized. [4 marks]<br>(b) Write class <b>PriceBoard</b> holding a Map&lt;String, Double&gt; with double getPrice(String symbol) and void updatePrice(String symbol, double price), using ReentrantReadWriteLock correctly. Write Main with 3 traders that each read twice and 1 feed that updates twice. [8 marks]<br>(c) Explain lock downgrading and why upgrading a read lock to a write lock is not allowed. [3 marks]`,
  answer:`<p><b>(a)</b> Reads are frequent and do not change data, so many traders can read together under the shared read lock; synchronized would make readers wait for each other. The write lock is exclusive, so updates never overlap with reads (no inconsistent prices) or other writes.</p>
<p><b>(c)</b> Downgrading: while holding the write lock, acquire the read lock, then release the write lock – allowed, keeps a consistent view. Upgrading: a thread holding a read lock that requests the write lock waits for all readers to leave – including itself – so it deadlocks.</p>`,
  code:`import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.locks.ReentrantReadWriteLock;

class PriceBoard {
    private final Map<String, Double> prices = new HashMap<>();
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true);

    public double getPrice(String symbol) {
        rw.readLock().lock();                     // shared
        try {
            return prices.getOrDefault(symbol, 0.0);
        } finally {
            rw.readLock().unlock();
        }
    }

    public void updatePrice(String symbol, double price) {
        rw.writeLock().lock();                    // exclusive
        try {
            prices.put(symbol, price);
            System.out.println("Feed updated " + symbol + " = " + price);
        } finally {
            rw.writeLock().unlock();
        }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        PriceBoard board = new PriceBoard();
        board.updatePrice("JKH", 195.0);
        Thread[] all = new Thread[4];
        for (int i = 0; i < 3; i++) {
            all[i] = new Thread(() -> {
                for (int k = 0; k < 2; k++)
                    System.out.println(Thread.currentThread().getName() + " sees " + board.getPrice("JKH"));
            }, "Trader-" + (i + 1));
        }
        all[3] = new Thread(() -> { board.updatePrice("JKH", 197.5); board.updatePrice("JKH", 196.0); }, "Feed");
        for (Thread t : all) t.start();
        for (Thread t : all) t.join();
    }
}`,
  points:['Readers share / reads don’t modify','synchronized blocks readers unnecessarily','Write lock exclusive / consistency','Map field + ReentrantReadWriteLock','getPrice uses read lock, unlock in finally','updatePrice uses write lock, unlock in finally','3 traders + 1 feed started','join','Downgrading explained','Upgrade deadlock explained']},

{ id:'m2-7', topic:'callable', kind:'code', marks:15, source:M2,
  q:`A university calculates the average mark of 5 students in parallel. Each student has an array of module marks.<br>(a) Describe FOUR methods of the Future interface. [4 marks]<br>(b) Write AverageTask implements Callable&lt;Double&gt;, and a Main that puts five tasks in a List, runs them all with invokeAll on a pool of 3 threads, prints each average and the class average, and shuts down. [8 marks]<br>(c) Explain how invokeAny would behave with the same list. [3 marks]`,
  answer:`<p><b>(a)</b> get() – waits for and returns the result; get(timeout, unit) – waits at most the timeout, TimeoutException; isDone() – finished?; cancel(mayInterrupt) – attempt to cancel; isCancelled(). get() wraps task exceptions in ExecutionException.</p>
<p><b>(c)</b> invokeAny returns the result of the first task to complete successfully (one Double, not a list) and cancels the others; it throws ExecutionException only if every task fails.</p>`,
  code:`import java.util.*;
import java.util.concurrent.*;

class AverageTask implements Callable<Double> {
    private final String student;
    private final int[] marks;
    AverageTask(String student, int[] marks) { this.student = student; this.marks = marks; }

    @Override
    public Double call() {
        int sum = 0;
        for (int m : marks) sum += m;
        return (double) sum / marks.length;
    }
    String getStudent() { return student; }
}

public class Main {
    public static void main(String[] args) throws InterruptedException, ExecutionException {
        List<AverageTask> tasks = List.of(
            new AverageTask("Amal", new int[]{72, 65, 80}),
            new AverageTask("Nimal", new int[]{55, 60, 58}),
            new AverageTask("Kamal", new int[]{90, 85, 88}),
            new AverageTask("Sara", new int[]{40, 52, 61}),
            new AverageTask("Dilini", new int[]{77, 69, 74}));

        ExecutorService pool = Executors.newFixedThreadPool(3);
        List<Future<Double>> results = pool.invokeAll(tasks);   // waits for all

        double sum = 0;
        for (int i = 0; i < results.size(); i++) {
            double avg = results.get(i).get();
            sum += avg;
            System.out.printf("%s: %.2f%n", tasks.get(i).getStudent(), avg);
        }
        System.out.printf("Class average: %.2f%n", sum / results.size());
        pool.shutdown();
    }
}`,
  points:['get','get with timeout','isDone','cancel / isCancelled','Callable<Double> returning average','Tasks stored in a List','newFixedThreadPool(3)','invokeAll returns List<Future>','get() each + class average','Exceptions handled / declared','shutdown','invokeAny: first successful result','invokeAny: cancels others / single value']},

{ id:'m2-8', topic:'sem', kind:'code', marks:15, source:M2,
  q:`A pizza conveyor holds at most 4 pizzas. Two chef threads each make 4 pizzas; two delivery threads each take 4.<br>(a) Explain the role and starting value of each of the three semaphores empty, full and mutex. [4 marks]<br>(b) Write class <b>Conveyor</b> with put(String) and take() using only these three semaphores, and Main with 2 chefs and 2 delivery riders. [9 marks]<br>(c) What goes wrong if put() acquires mutex before empty? [2 marks]`,
  answer:`<p><b>(a)</b> empty = 4: counts free places, producers acquire it; full = 0: counts pizzas waiting, consumers acquire it; mutex = 1: binary semaphore giving mutual exclusion on the queue itself.</p>
<p><b>(c)</b> When the conveyor is full a chef would hold mutex while blocked on empty; riders need mutex to take a pizza, so nobody can make space – deadlock.</p>`,
  code:`import java.util.LinkedList;
import java.util.Queue;
import java.util.concurrent.Semaphore;

class Conveyor {
    private final Queue<String> belt = new LinkedList<>();
    private final Semaphore empty = new Semaphore(4);
    private final Semaphore full = new Semaphore(0);
    private final Semaphore mutex = new Semaphore(1);

    public void put(String pizza) throws InterruptedException {
        empty.acquire();
        mutex.acquire();
        try {
            belt.add(pizza);
            System.out.println(Thread.currentThread().getName() + " put " + pizza);
        } finally {
            mutex.release();
        }
        full.release();
    }

    public String take() throws InterruptedException {
        full.acquire();
        mutex.acquire();
        String pizza;
        try {
            pizza = belt.poll();
            System.out.println(Thread.currentThread().getName() + " took " + pizza);
        } finally {
            mutex.release();
        }
        empty.release();
        return pizza;
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        Conveyor c = new Conveyor();
        Thread[] all = new Thread[4];
        for (int i = 0; i < 2; i++) {
            int id = i + 1;
            all[i] = new Thread(() -> {
                try { for (int p = 1; p <= 4; p++) c.put("Pizza-" + id + "." + p); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "Chef-" + id);
            all[i + 2] = new Thread(() -> {
                try { for (int p = 1; p <= 4; p++) { c.take(); Thread.sleep(100); } }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, "Rider-" + id);
        }
        for (Thread t : all) t.start();
        for (Thread t : all) t.join();
    }
}`,
  points:['empty = 4, free places','full = 0, items','mutex = 1, protects queue','Queue field','put: empty → mutex → add → mutex release → full release','take: full → mutex → poll → mutex release → empty release','mutex released in finally','2 chefs + 2 riders started','join','Deadlock explanation']},

/* ======================= MOCK PAPER 3 ======================= */
{ id:'m3-1', topic:'sched', kind:'theory', marks:10, source:M3,
  q:`Explain each of the following, with a short example. (2 marks each)<br>(a) Sub-process (b) Thread priority (c) Preemptive scheduling (d) Spurious wakeup (e) Compare-and-swap`,
  answer:`<p><b>(a)</b> A process created by a parent process (e.g. ProcessBuilder launching another program); runs concurrently with its own memory.</p>
<p><b>(b)</b> An int 1–10 (default 5) set with setPriority() that hints to the scheduler; not a guarantee of order.</p>
<p><b>(c)</b> The scheduler can stop a running thread to give the CPU to another (e.g. a higher-priority thread or when a time slice ends); equal priorities share round robin.</p>
<p><b>(d)</b> A waiting thread wakes without being notified; therefore wait()/await() are always called inside a while loop that re-checks the condition.</p>
<p><b>(e)</b> An atomic CPU operation: set a variable to a new value only if it still equals the expected value, otherwise fail and retry; basis of AtomicInteger (lock-free).</p>`,
  points:['Sub-process: created by parent','Sub-process: own memory / example','Priority 1–10, default 5','Priority only a hint','Preemption: scheduler stops running thread','Preemption: example / round robin','Spurious: wake without notify','Spurious: while loop','CAS: update only if still expected','CAS: retry / AtomicInteger, lock-free']},

{ id:'m3-2', topic:'lifecycle', kind:'theory', marks:10, source:M3,
  q:`Study this code. <code>slow</code> holds the lock on <code>shared</code> for 2 seconds.<pre>Object shared = new Object();
Thread slow = new Thread(() -> {
    synchronized (shared) {
        try { Thread.sleep(2000); } catch (InterruptedException e) { }
    }
}, "Slow");
Thread fast = new Thread(() -> {
    synchronized (shared) { System.out.println("fast got the lock"); }
}, "Fast");

System.out.println(slow.getState());   // (1)
slow.start();
Thread.sleep(100);
fast.start();
Thread.sleep(100);
System.out.println(slow.getState());   // (2)
System.out.println(fast.getState());   // (3)
fast.join();
System.out.println(fast.getState());   // (4)</pre>(a) State what is printed at (1)–(4) and justify each. During fast.join(), which thread is WAITING? [6 marks]<br>(b) Explain the difference between BLOCKED and WAITING. [4 marks]`,
  answer:`<p><b>(a)</b> (1) <b>NEW</b> – not started. (2) <b>TIMED_WAITING</b> – Slow is inside sleep(2000) while holding the lock. (3) <b>BLOCKED</b> – Fast is trying to enter synchronized(shared), held by Slow. (4) <b>TERMINATED</b> – after Slow released the lock Fast ran and finished; join returned. During fast.join() the <b>main</b> thread is WAITING.</p>
<p><b>(b)</b> BLOCKED: waiting to acquire a monitor lock (entering synchronized) – ends automatically when the lock is free. WAITING: waiting indefinitely for another thread’s action – wait() (needs notify/notifyAll), join() (needs the thread to end), LockSupport.park/Condition.await.</p>`,
  points:['(1) NEW','(2) TIMED_WAITING with reason','(3) BLOCKED with reason','(4) TERMINATED','main is WAITING in join','BLOCKED = waiting for monitor lock','WAITING = waiting for another thread’s action','Examples of methods for each']},

{ id:'m3-3', topic:'rw', kind:'theory', marks:10, source:M3,
  q:`(a) Describe the readers–writers problem and the three versions (reader preference, writer preference, fair) – who can starve in each? [6 marks]<br>(b) Why is a single synchronized lock a poor solution, and which Java class solves it? [4 marks]`,
  answer:`<p><b>(a)</b> Shared data with readers (read only) and writers (modify). Many readers may read together; a writer needs exclusive access. First problem (reader preference): readers enter whenever no writer is writing → writers can starve. Second problem (writer preference): once a writer waits, new readers are held back → readers can starve. Fair/FIFO: served in arrival order, consecutive readers still share → no starvation.</p>
<p><b>(b)</b> synchronized allows only one thread at a time, so readers block each other even though reading is safe – poor concurrency. ReentrantReadWriteLock gives a shared read lock and an exclusive write lock (fair mode with true).</p>`,
  points:['Readers vs writers definition','Many readers together','Writer exclusive','Reader preference → writers starve','Writer preference → readers starve','Fair → nobody starves','synchronized serialises readers','ReentrantReadWriteLock read/write locks']},

{ id:'m3-4', topic:'custompool', kind:'theory', marks:10, source:M3,
  q:`(a) Describe the four built-in rejection policies of ThreadPoolExecutor with a use case for each. [4 marks]<br>(b) A pool has core 1, max 2, an ArrayBlockingQueue of capacity 3 and DiscardOldestPolicy. Seven long tasks T1–T7 arrive at once. Trace each task and list which tasks are eventually executed. [6 marks]`,
  answer:`<p><b>(a)</b> AbortPolicy – throws RejectedExecutionException (critical work, e.g. payments). CallerRunsPolicy – submitting thread runs it, slowing submission/backpressure (uploads). DiscardPolicy – silently drops the new task (non-critical metrics). DiscardOldestPolicy – drops the oldest queued task and retries the new one (live feeds where newest data matters).</p>
<p><b>(b)</b> T1 → core thread. T2, T3, T4 → queue (full). T5 → extra thread (max 2). T6 → rejected: oldest queued T2 is discarded, T6 queued (T3, T4, T6). T7 → T3 discarded, T7 queued (T4, T6, T7). Executed: <b>T1, T5, T4, T6, T7</b>; T2 and T3 are lost.</p>`,
  points:['AbortPolicy + use','CallerRunsPolicy + use','DiscardPolicy + use','DiscardOldestPolicy + use','T1 core thread','T2–T4 queued','T5 extra thread','T6 discards T2','T7 discards T3','Executed set correct']},

{ id:'m3-5', topic:'locks', kind:'code', marks:15, source:M3,
  q:`A smart parking system: two Sensor threads each detect 4 vehicles and add them to a shared buffer of capacity 5; one Manager thread processes all 8 vehicles (300 ms each).<br>(a) For a BlockingQueue explain add(), offer() and put(), and poll() and take(). [4 marks]<br>(b) Write the program with an ArrayBlockingQueue&lt;String&gt; – classes Sensor, Manager and Main. Do not use synchronized, wait or notify. [8 marks]<br>(c) Give two advantages of BlockingQueue over a hand-written wait/notify buffer. [3 marks]`,
  answer:`<p><b>(a)</b> add – throws IllegalStateException when full; offer – returns false when full; put – blocks until space. poll – returns null when empty; take – blocks until an element is available.</p>
<p><b>(c)</b> Waiting/signalling and locking are built in (no while/wait/notify mistakes, no missed signals or IllegalMonitorStateException); less code; tested library implementation with timeouts (offer/poll with time) and fairness option.</p>`,
  code:`import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;

class Sensor implements Runnable {
    private final BlockingQueue<String> buffer;
    Sensor(BlockingQueue<String> buffer) { this.buffer = buffer; }
    public void run() {
        try {
            for (int i = 1; i <= 4; i++) {
                String v = Thread.currentThread().getName() + "-Vehicle-" + i;
                buffer.put(v);                       // blocks if full
                System.out.println("Detected " + v);
                Thread.sleep(100);
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

class Manager implements Runnable {
    private final BlockingQueue<String> buffer;
    Manager(BlockingQueue<String> buffer) { this.buffer = buffer; }
    public void run() {
        try {
            for (int i = 1; i <= 8; i++) {
                String v = buffer.take();            // blocks if empty
                System.out.println("Manager processing " + v);
                Thread.sleep(300);
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> buffer = new ArrayBlockingQueue<>(5);
        Thread s1 = new Thread(new Sensor(buffer), "Sensor1");
        Thread s2 = new Thread(new Sensor(buffer), "Sensor2");
        Thread m = new Thread(new Manager(buffer), "Manager");
        s1.start(); s2.start(); m.start();
        s1.join(); s2.join(); m.join();
        System.out.println("All vehicles processed");
    }
}`,
  points:['add/offer/put difference','poll/take difference','ArrayBlockingQueue(5)','Sensor Runnable with put()','4 vehicles each','Manager Runnable with take() 8 times','Processing sleep','No synchronized/wait/notify','Main: shared queue, 3 threads started','join','Advantage 1','Advantage 2']},

{ id:'m3-6', topic:'coord', kind:'code', marks:15, source:M3,
  q:`Three students work on a project in three phases (research, slides, presentation). A fourth student joins at the start of the slides phase and leaves after it.<br>(a) Compare CountDownLatch and Phaser. [4 marks]<br>(b) Write the program with a Phaser: the three students use arriveAndAwaitAdvance() between phases and arriveAndDeregister() at the end; the extra student is registered with register() and leaves with arriveAndDeregister(). Print the phase number with getPhase(). [8 marks]<br>(c) What do awaitAdvance(phase) and onAdvance() do? [3 marks]`,
  answer:`<p><b>(a)</b> Latch: one-shot count to zero; workers countDown, waiters await; party count fixed. Phaser: reusable over many phases; parties wait for each other with arriveAndAwaitAdvance; parties can join (register/bulkRegister) and leave (arriveAndDeregister) at runtime; can arrive without waiting (arrive()).</p>
<p><b>(c)</b> awaitAdvance(phase) lets a thread wait for a phase to complete without being a party (e.g. a supervisor). onAdvance(phase, parties) is overridden to run an action each time a phase completes; returning true terminates the phaser.</p>`,
  code:`import java.util.concurrent.Phaser;

public class Main {
    public static void main(String[] args) {
        Phaser phaser = new Phaser(3);

        for (int i = 1; i <= 3; i++) {
            int id = i;
            new Thread(() -> {
                String me = Thread.currentThread().getName();
                System.out.println(me + " research (phase " + phaser.getPhase() + ")");
                phaser.arriveAndAwaitAdvance();

                if (id == 1) {                                   // student 4 joins for slides
                    phaser.register();
                    new Thread(() -> {
                        System.out.println("Student-4 joins slides (phase " + phaser.getPhase() + ")");
                        phaser.arriveAndDeregister();            // helps with slides, then leaves
                    }, "Student-4").start();
                }

                System.out.println(me + " slides (phase " + phaser.getPhase() + ")");
                phaser.arriveAndAwaitAdvance();

                System.out.println(me + " presents (phase " + phaser.getPhase() + ")");
                phaser.arriveAndDeregister();
            }, "Student-" + i).start();
        }
    }
}`,
  points:['Latch one-shot / fixed','Phaser reusable phases','Phaser dynamic parties','arrive without waiting','new Phaser(3)','arriveAndAwaitAdvance between phases','register() for 4th student','4th student arriveAndDeregister','arriveAndDeregister at end','getPhase printed','awaitAdvance meaning','onAdvance meaning']},

{ id:'m3-7', topic:'custompool', kind:'code', marks:15, source:M3,
  q:`An image service resizes 10 photos. Each resize is a Callable&lt;String&gt; that sleeps 500 ms and returns “photo-n resized by &lt;thread&gt;”.<br>(a) Explain corePoolSize, maximumPoolSize, keepAliveTime and the work queue. [4 marks]<br>(b) Create a ThreadPoolExecutor (core 2, max 3, keep-alive 10 s, ArrayBlockingQueue of 4, AbortPolicy). Submit the 10 tasks with submit(), catch RejectedExecutionException for tasks that are refused, then print every accepted result and shut down. [8 marks]<br>(c) Why use a bounded queue instead of Executors.newFixedThreadPool? [3 marks]`,
  answer:`<p><b>(a)</b> core: threads kept even when idle; max: most threads, extras created only when the queue is full; keepAlive: idle time before extra threads end; work queue: holds waiting tasks (bounded ArrayBlockingQueue here).</p>
<p><b>(b)</b> Capacity = 3 + 4 = 7, so photos 8–10 are rejected.</p>
<p><b>(c)</b> newFixedThreadPool uses an unbounded LinkedBlockingQueue – under load it grows until OutOfMemoryError and max is never used. A bounded queue caps memory, lets the pool grow to max, and makes overload visible through the policy.</p>`,
  code:`import java.util.*;
import java.util.concurrent.*;

public class ImageService {
    public static void main(String[] args) throws InterruptedException {
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
                2, 3, 10, TimeUnit.SECONDS,
                new ArrayBlockingQueue<>(4),
                new ThreadPoolExecutor.AbortPolicy());

        List<Future<String>> accepted = new ArrayList<>();
        for (int i = 1; i <= 10; i++) {
            int n = i;
            Callable<String> resize = () -> {
                Thread.sleep(500);
                return "photo-" + n + " resized by " + Thread.currentThread().getName();
            };
            try {
                accepted.add(pool.submit(resize));
            } catch (RejectedExecutionException e) {
                System.out.println("photo-" + n + " rejected - pool full");
            }
        }

        for (Future<String> f : accepted) {
            try {
                System.out.println(f.get());
            } catch (ExecutionException e) {
                System.out.println("failed: " + e.getCause());
            }
        }
        pool.shutdown();
        pool.awaitTermination(10, TimeUnit.SECONDS);
    }
}`,
  points:['corePoolSize','maximumPoolSize','keepAliveTime','work queue','ThreadPoolExecutor(2,3,10,SECONDS,ABQ(4))','AbortPolicy','Callable<String> returning message','submit inside try/catch RejectedExecutionException','Futures kept and get() printed','ExecutionException handled','shutdown + awaitTermination','Unbounded queue → OOM','Bounded queue benefits']},

{ id:'m3-8', topic:'virtual', kind:'code', marks:15, source:M3,
  q:`A delivery app checks the status of 50 orders with an external API that allows at most 5 calls at the same time. Each call takes about 200 ms.<br>(a) Why use a Semaphore here instead of a small fixed thread pool when using virtual threads? [3 marks]<br>(b) Write a program that uses newVirtualThreadPerTaskExecutor() to start one virtual thread per order, a Semaphore(5) to limit API calls, and an AtomicInteger to count completed checks; print the count and the elapsed time at the end. [9 marks]<br>(c) Why AtomicInteger rather than an int with synchronized here? [3 marks]`,
  answer:`<p><b>(a)</b> Virtual threads are cheap and should not be pooled; one per task is the intended model. The limit is on the external resource, not on threads, so a Semaphore(5) expresses it directly while blocked tasks simply unmount from carriers.</p>
<p><b>(b)</b> 50 calls / 5 at a time × 200 ms ≈ 2 seconds.</p>
<p><b>(c)</b> Incrementing one counter is a single-variable update: AtomicInteger uses lock-free CAS, never blocks and avoids synchronized (which in Java 21 can also pin virtual threads). Correctness is the same, with less overhead.</p>`,
  code:`import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class OrderStatus {
    public static void main(String[] args) {
        Semaphore apiLimit = new Semaphore(5);
        AtomicInteger completed = new AtomicInteger(0);
        long start = System.currentTimeMillis();

        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 1; i <= 50; i++) {
                int order = i;
                ex.submit(() -> {
                    try {
                        apiLimit.acquire();                 // at most 5 calls at once
                        try {
                            Thread.sleep(200);              // the API call
                            completed.incrementAndGet();
                        } finally {
                            apiLimit.release();
                        }
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    }
                    return order;
                });
            }
        }   // close() waits for every task

        System.out.println("Checked: " + completed.get());
        System.out.println("Took about " + (System.currentTimeMillis() - start) + " ms");
    }
}`,
  points:['Virtual threads are not pooled','Semaphore limits the resource, not threads','newVirtualThreadPerTaskExecutor in try-with-resources','One task per order (50)','Semaphore(5) acquire','release in finally','AtomicInteger incrementAndGet','Prints count + elapsed time','InterruptedException handled','~2 s estimate / waits for all','CAS lock-free','synchronized blocks / can pin']}
);

CP.papers = CP.papers || [];
const mk = (n, src) => ({ id:'mock'+n, title:`Mock Test Paper ${n} (2026 practice)`, minutes:120,
  note:`Eight questions in the 2023-24 format. Section A: Questions 1–4 (10 marks each). Section B: Questions 5–8 (15 marks each), including full Java programs.`,
  items:[1,2,3,4,5,6,7,8].map(q => ['m'+n+'-'+q]) });
CP.papers.unshift(mk(1), mk(2), mk(3));
