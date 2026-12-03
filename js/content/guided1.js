/* Guided discovery: teach each theory through a chain of questions.
   step: { q, code?, opts?, a?, think?, teach, term? }
   - opts + a  → multiple choice; the explanation appears after answering
   - think     → open question; learner answers (in words or typed) then reveals
   - term      → [name, definition] introduced by this step */
window.CP = window.CP || {};
CP.guided = CP.guided || {};

CP.guided.java0 = [
 {q:`You write [[BankAccount a = new BankAccount(100);]] Where does the BankAccount object live, and what does the variable [[a]] actually hold?`, opts:['a holds the whole object','The object lives on the heap; a holds a reference (address) to it','The object lives inside the variable a on the stack','a holds a copy of the class'], a:1,
  teach:`Objects are created on the <b>heap</b>. A variable only stores a <b>reference</b> – like a phone number that lets you reach the object.`, term:['Reference','A value in a variable that points to an object on the heap.']},
 {q:`Then you write [[BankAccount b = a; b.deposit(50);]] What does [[a.getBalance()]] return?`, opts:['100','150','50','Compile error'], a:1,
  teach:`[[b = a]] copies the <b>reference</b>, not the object. a and b now point to the <i>same</i> object, so a change through b is visible through a. <b>This is exactly how threads share data later</b>: two threads holding references to one object.`},
 {q:`A method has a local variable [[int total = 0;]]. Two different calls of the method run at the same time. Do they share [[total]]?`, opts:['Yes, always','No – each call gets its own local variable','Only if it is final'], a:1,
  teach:`Local variables live on the <b>stack</b> of whoever runs the method, so every call (and later, every thread) has its own copy. <b>Fields</b> inside a shared object are what get shared.`},
 {q:`Your class [[Printer]] already [[extends Device]]. Can it also [[extends Thread]]?`, opts:['Yes','No – Java allows only one superclass','Only if Device is abstract'], a:1,
  teach:`Java has <b>single inheritance</b> of classes. But a class can <b>implement</b> as many interfaces as it likes – remember this, it is why we prefer [[implements Runnable]].`, term:['Interface','A type listing methods a class promises to implement; a class can implement many interfaces.']},
 {q:`[[Runnable]] is an interface with exactly one method, [[void run()]]. What is the shortest way to make a Runnable that prints “hi”?`, opts:['class Hi implements Runnable { ... }','new Runnable() { public void run() { ... } }','() -> System.out.println("hi")','All three work; the lambda is shortest'], a:3,
  teach:`An interface with one abstract method is a <b>functional interface</b>, so a <b>lambda</b> [[() -> ...]] can implement it. All three forms create an object with a run() method.`, term:['Lambda expression','A short implementation of a functional interface, written (parameters) -> body.']},
 {q:`[[Thread.sleep(500);]] does not compile on its own. Why?`, opts:['sleep is private','It throws InterruptedException, a checked exception you must catch or declare','500 is too small','It needs an object'], a:1,
  teach:`<b>Checked exceptions</b> must be handled with try/catch or declared with [[throws]]. Nearly every “waiting” method in this course throws InterruptedException.`, term:['Checked exception','An exception the compiler forces you to catch or declare.']},
 {q:`You lock something at the start of a method and must unlock it at the end – even if an exception happens in the middle. Where do you put the unlock?`, opts:['At the end of try','In catch','In finally','After the method'], a:2,
  teach:`[[finally]] <b>always</b> runs – after normal completion, after an exception, even after return. You will release every lock and permit in finally.`, term:['finally block','A block that always runs after try/catch; used for cleanup such as releasing locks.']},
 {q:`Why does [[List<int> marks]] fail but [[List<Integer> marks]] works?`, opts:['int is too small','Generics only accept object types, so use the wrapper class Integer','List cannot hold numbers'], a:1,
  teach:`Generic types need <b>objects</b>: Integer, Double, Boolean. A formative answer lost marks for [[List<int>]].`}
];

CP.guided.basics = [
 {q:`Your laptop plays music while you type in Word. It has only <b>one</b> CPU core. How can both happen “at the same time”?`, think:true,
  teach:`The CPU switches between the tasks very quickly – a few milliseconds each – so they <i>appear</i> simultaneous. Doing several tasks over the same period by switching is called <b>concurrency</b>.`, term:['Concurrency','Several tasks are in progress over the same period, possibly by interleaving on one core.']},
 {q:`Now the laptop has <b>four</b> cores. What is different?`, opts:['Nothing','Tasks can truly run at the same instant on different cores','Tasks must run one after another'], a:1,
  teach:`With several cores, tasks can execute <b>at exactly the same instant</b>. That is <b>parallelism</b> – one way of achieving concurrency. Concurrency is about <i>dealing with</i> many things; parallelism is about <i>doing</i> many things at once.`, term:['Parallelism','Tasks execute at the same instant on different cores.']},
 {q:`If tasks run one after another, each finishing before the next starts, what is that called?`, opts:['Parallel','Sequential','Concurrent'], a:1, teach:`<b>Sequential</b> execution – a normal Java program with only the main thread.`, term:['Sequential execution','Tasks run one after another, each finishing before the next starts.']},
 {q:`Chrome and Spotify are both open. Can Chrome directly read Spotify’s variables in memory?`, opts:['Yes','No – each running program has its own private memory'], a:1,
  teach:`Each running program is a <b>process</b> with its own <b>address space</b>. Processes are isolated and heavy; they talk through files, pipes or sockets (IPC).`, term:['Process','A program in execution with its own private memory.']},
 {q:`Inside one Chrome tab, one part downloads an image while another part handles your scrolling. Do these two parts need separate memory?`, opts:['Yes, separate processes','No – they are threads of the same process and share its memory'], a:1,
  teach:`A <b>thread</b> is a path of execution <i>inside</i> a process. Threads share the process’s heap (objects), but each has its own stack and program counter. That makes them <b>lightweight</b> – and dangerous, because shared memory can be corrupted.`, term:['Thread','The smallest unit of execution inside a process; shares heap, has its own stack.']},
 {q:`When the CPU stops running thread A and starts thread B, what must it do first?`, think:true,
  teach:`Save A’s state (registers, program counter, stack pointer) and load B’s. That is a <b>context switch</b>. It is pure overhead – no useful work happens – and it is cheaper between threads than between processes because threads share memory.`, term:['Context switch','Saving one thread’s state and loading another’s; pure overhead.']},
 {q:`Who decides which thread runs next, and can you predict the order?`, opts:['The programmer, yes','The thread scheduler (JVM + OS), and no – the order is unpredictable','The order of start() calls, yes'], a:1,
  teach:`The <b>thread scheduler</b> decides. Execution is <b>non-deterministic</b>: run the same program twice and the output order may change. Never write code that depends on a particular order unless you enforce it.`},
 {q:`A program (process) starts another program, like your Java code launching [[notepad.exe]]. What do we call the new one?`, opts:['A thread','A sub-process (child process)','A daemon'], a:1,
  teach:`A <b>sub-process</b> is created by a parent process. It runs concurrently but has its own memory.`, term:['Sub-process','A process created by a parent process, with its own memory.']}
];

CP.guided.create = [
 {q:`Every Java program already runs on one thread. What is its name?`, opts:['Thread-0','main','JVM','default'], a:1, teach:`The JVM starts [[main()]] on a thread called <b>main</b>. To do two things at once we must create more threads.`},
 {q:`Here is a task: [[Runnable task = () -> System.out.println("hi");]] Does creating this object start a thread?`, opts:['Yes','No – it is just an object describing work'], a:1,
  teach:`A Runnable is only the <b>task</b> (the recipe). A <b>Thread</b> is the worker (the cook) that executes it: [[new Thread(task)]].`, term:['Runnable','A functional interface with run(); describes a task a thread can execute.']},
 {q:`What does this print?`, code:`Thread t = new Thread(() -> System.out.println(Thread.currentThread().getName()), "Helper");
t.run();`, opts:['Helper','main','Thread-0'], a:1,
  teach:`[[run()]] is an ordinary method call. The code runs on the <b>current</b> thread (main) and no new thread is created. This is the most common beginner mistake – and Mock Q3(b).`},
 {q:`Change [[t.run()]] to [[t.start()]]. Now what prints, and what is different?`, opts:['main – nothing changes','Helper – a new thread was created which then called run()'], a:1,
  teach:`[[start()]] asks the JVM to create a new thread; that thread calls run(). start() returns immediately, so main continues <b>concurrently</b>.`, term:['start()','Creates a new thread that calls run() concurrently; can be called only once.']},
 {q:`What happens if you call [[t.start()]] a second time?`, opts:['It runs again','Nothing','IllegalThreadStateException'], a:2, teach:`A thread can be started only once. A finished thread is dead and cannot be restarted.`},
 {q:`You can make a thread by [[extends Thread]] or by [[implements Runnable]]. Your class already extends another class. Which must you use, and why is it generally preferred?`, think:true,
  teach:`<b>implements Runnable</b>: Java allows only one superclass; it separates the <i>task</i> from the <i>thread</i>; and the same Runnable can be given to many threads or to a thread pool. Full list of ways: extend Thread, implement Runnable, lambda, anonymous class, Callable (with an executor).`},
 {q:`Main starts two workers and immediately prints “All done”. Is “All done” printed last?`, opts:['Always','Not necessarily – main does not wait'], a:1,
  teach:`main keeps running while the workers run. To wait, call [[worker.join()]]: the calling thread waits until the worker terminates.`, term:['join()','Makes the calling thread wait until the target thread terminates.']},
 {q:`Inside a synchronized block a thread calls [[Thread.sleep(2000)]]. Does it let other threads in during those 2 seconds?`, opts:['Yes, it releases the lock','No, sleep keeps every lock'], a:1,
  teach:`[[sleep()]] pauses the current thread but <b>keeps all locks</b>. Remember this – [[wait()]] (later) is different.`, term:['sleep()','Pauses the current thread for a time without releasing locks.']},
 {q:`How do you politely ask a sleeping thread to stop?`, opts:['stop()','interrupt()','kill()'], a:1,
  teach:`[[interrupt()]] sets a flag; a thread in sleep/wait/join wakes with InterruptedException. Good practice in catch: [[Thread.currentThread().interrupt();]] to restore the flag.`, term:['interrupt()','Sets a thread’s interrupt flag; wakes a sleeping/waiting thread with InterruptedException.']}
];

CP.guided.race = [
 {q:`Two threads each run [[count++]] once on the same object. count starts at 0. What do you <i>expect</i> at the end?`, opts:['1','2','0'], a:1, teach:`You expect 2. Keep that answer in mind…`},
 {q:`[[count++]] looks like one step. How many steps does the CPU really do?`, opts:['1','3: read, add, write'], a:1, teach:`It <b>reads</b> count into a register, <b>adds</b> 1, then <b>writes</b> it back. Another thread can run between any two of those steps.`},
 {q:`Follow this order. What is count at the end?`, code:`T1 reads 0
T2 reads 0
T1 adds 1 -> 1, writes 1
T2 adds 1 -> 1, writes 1`, opts:['2','1','0'], a:1,
  teach:`<b>1</b>. T2 overwrote T1’s update – a <b>lost update</b>. Because the result depends on the timing of the threads, this is a <b>race condition</b>. Try it in the simulator in the Learn step.`, term:['Race condition','Threads access shared data without synchronization and the result depends on their timing.']},
 {q:`The textbook calls “one thread’s update overwriting another’s because their operations interleave” by a special name. Which?`, opts:['Deadlock','Interference','Starvation'], a:1,
  teach:`<b>Interference</b>. The classic example is the Ornamental Garden: two turnstiles add to one visitor counter and some visitors are never counted.`, term:['Interference','Interleaved operations on shared data cause an update to be overwritten or lost.']},
 {q:`Which lines in a bank [[withdraw()]] method are dangerous if two threads run them together?`, code:`public void withdraw(int amount) {
    System.out.println("Withdrawing...");     // A
    if (balance >= amount) {                  // B
        balance = balance - amount;           // C
    }
}`, opts:['Only A','B and C','A, B and C'], a:1,
  teach:`B and C read and write the <b>shared</b> field balance. Code that touches shared data and must not be run by two threads at once is a <b>critical section</b>. Line A is harmless.`, term:['Critical section','Code that accesses shared data and must not be executed by more than one thread at a time.']},
 {q:`What rule would fix the problem?`, think:true,
  teach:`Allow <b>only one thread at a time</b> inside the critical section. That rule is <b>mutual exclusion</b>. If the read-check-write happens as one uninterruptible unit it is <b>atomic</b>.`, term:['Mutual exclusion','Only one thread at a time may execute a critical section.']},
 {q:`Java’s simplest tool for mutual exclusion is a keyword. Add it so withdraw is safe.`, opts:['volatile','synchronized','static','final'], a:1,
  teach:`[[public synchronized void withdraw(int amount)]] – a thread must take the object’s lock before entering; others wait. The check and the update are now inside the same lock. Next lesson topics build on this.`}
];

CP.guided.sched = [
 {q:`Ten threads are ready but there are four cores. Can you make one thread “more important”?`, opts:['Yes, setPriority','No'], a:0, teach:`Every thread has a <b>priority</b> from 1 (MIN) to 10 (MAX), default 5 (NORM), set with [[setPriority()]].`, term:['Thread priority','An integer 1–10 (default 5) hinting to the scheduler how important a thread is.']},
 {q:`Thread High has priority 10, Low has 1. Is High guaranteed to finish first?`, opts:['Yes','No – priority is only a hint'], a:1,
  teach:`Java passes priorities to the OS, which may ignore them. Say “<i>may</i> get more CPU time”, never “will run first”.`},
 {q:`High-priority thread becomes runnable while Low is running. The scheduler stops Low and runs High. What is this called?`, opts:['Preemption','Deadlock','Joining'], a:0,
  teach:`<b>Preemptive scheduling</b>: the scheduler can interrupt a running thread. Threads of equal priority usually share the CPU <b>round robin</b> (a time slice each).`, term:['Preemptive scheduling','The scheduler can stop a running thread to give the CPU to another.']},
 {q:`main finishes but one thread is still logging forever. Does the program end?`, opts:['Never','Only if that thread is a daemon'], a:1,
  teach:`The JVM waits for all <b>user</b> threads. A <b>daemon</b> thread is a background helper: when only daemons remain, the JVM exits and kills them. Example: garbage collector, auto-save.`, term:['Daemon thread','Background thread; the JVM exits without waiting for it.']},
 {q:`[[t.start(); t.setDaemon(true);]] – what happens?`, opts:['Works','IllegalThreadStateException'], a:1, teach:`Daemon status must be set <b>before</b> start().`},
 {q:`Would you save a payment record in a daemon thread?`, opts:['Yes','No'], a:1, teach:`No – a daemon can be killed half-way through. Only non-critical background work.`},
 {q:`You want to interrupt all 20 worker threads with one call. Old Java offered a container for threads. Which?`, opts:['ThreadGroup','ThreadList','Executor'], a:0,
  teach:`A <b>ThreadGroup</b> groups threads: [[activeCount()]], [[interrupt()]], [[setMaxPriority()]], [[list()]]. It is legacy today – executors (later) are preferred.`, term:['Thread group','Groups related threads so they can be managed together.']}
];

CP.guided.lifecycle = [
 {q:`You have written [[Thread t = new Thread(task);]] but not called start(). Is it running?`, opts:['Yes','No – it is NEW'], a:1, teach:`State <b>NEW</b>: object exists, no thread yet.`, term:['NEW','Thread created but start() not called.']},
 {q:`After [[start()]], is the thread definitely on the CPU?`, opts:['Yes','No – it is ready to run, or running'], a:1, teach:`Java has one state for both: <b>RUNNABLE</b>.`, term:['RUNNABLE','Ready to run or running.']},
 {q:`The thread reaches a [[synchronized]] block, but another thread holds the lock. What state?`, opts:['WAITING','BLOCKED','TIMED_WAITING'], a:1, teach:`<b>BLOCKED</b> = waiting to get a monitor lock.`, term:['BLOCKED','Waiting to acquire a monitor lock held by another thread.']},
 {q:`main calls [[worker.join()]] with no timeout. Which thread is waiting, and in what state?`, opts:['worker, BLOCKED','main, WAITING','main, BLOCKED'], a:1, teach:`The <b>caller</b> waits indefinitely: <b>WAITING</b>. [[wait()]] with no timeout also gives WAITING.`, term:['WAITING','Waiting indefinitely for another thread (wait(), join()).']},
 {q:`[[Thread.sleep(1000)]] – which state?`, opts:['WAITING','TIMED_WAITING','BLOCKED'], a:1, teach:`Any wait with a time limit is <b>TIMED_WAITING</b>: sleep(ms), wait(ms), join(ms).`, term:['TIMED_WAITING','Waiting with a time limit.']},
 {q:`run() returns. Can you start the thread again?`, opts:['Yes','No – TERMINATED is final'], a:1, teach:`<b>TERMINATED</b>; start() would throw IllegalThreadStateException.`, term:['TERMINATED','run() has finished; cannot be restarted.']},
 {q:`A thread in [[wait()]] is notified. Does it go straight back to RUNNABLE?`, opts:['Yes','No – first BLOCKED, because it must re-acquire the lock'], a:1, teach:`The notifier still holds the lock, so the woken thread is BLOCKED until it gets it. Drive these transitions yourself in the Learn-step simulator.`}
];

CP.guided.sync = [
 {q:`Every Java object comes with something built in that [[synchronized]] uses. What is it?`, opts:['A thread','An intrinsic lock (monitor)','A queue of tasks'], a:1, teach:`Every object has one <b>intrinsic lock</b>. synchronized takes it on entry and releases it on exit – automatically, even on exceptions.`, term:['Intrinsic lock','The built-in lock every object has, used by synchronized.']},
 {q:`[[public synchronized void deposit()]] – which object’s lock is taken?`, opts:['The class','this – the object the method is called on','A new object'], a:1, teach:`Instance method → [[this]]. So two threads on the <b>same</b> account wait for each other; on <b>different</b> accounts they don’t.`},
 {q:`[[public static synchronized void recordSale()]] – which lock?`, opts:['this','The Class object, e.g. TicketCounter.class'], a:1, teach:`Static → the class object, shared by all instances. Also blocks: [[synchronized(this) { }]] and [[synchronized(TicketCounter.class) { }]]. That is the <b>four forms</b>.`},
 {q:`Why might you prefer a synchronized <b>block</b> around three lines over a synchronized <b>method</b> of fifty lines?`, think:true, teach:`A smaller critical section means threads hold the lock for less time – less waiting, better performance.`},
 {q:`A synchronized method calls another synchronized method on the same object. Does the thread block itself?`, opts:['Yes, deadlock','No – the lock is reentrant'], a:1, teach:`<b>Reentrant</b>: the owner can take the same lock again (a hold count goes up).`, term:['Reentrancy','A thread holding a lock can acquire it again without blocking.']},
 {q:`Thread A sets [[running = false]]. Thread B loops [[while (running)]] and never stops, even without any race on counting. Why might that happen?`, think:true, teach:`Each core can cache values. B may keep reading a <b>stale</b> copy. This is a <b>memory visibility</b> problem. synchronized fixes it (exit flushes, entry refreshes – <i>happens-before</i>). For a simple flag, [[volatile]] is enough.`, term:['Memory visibility','A change by one thread can be seen by other threads.']},
 {q:`Does [[volatile int count; count++;]] fix the race condition?`, opts:['Yes','No'], a:1, teach:`volatile gives <b>visibility only</b>, not atomicity. count++ is still read–add–write.`, term:['volatile','Every read/write goes to main memory; visibility only, no mutual exclusion.']},
 {q:`Put it together: shared data + methods + one-thread-at-a-time + the ability to wait for a condition. What is this construct called?`, opts:['Semaphore','Monitor','Thread pool'], a:1,
  teach:`A <b>monitor</b> (Hoare, Brinch Hansen): encapsulated data, mutual exclusion via the lock (entry set), and condition waiting (wait set). In Java every object is a monitor: synchronized + wait/notify – the next lesson.`, term:['Monitor','Shared data + operations with one thread inside at a time and condition waiting.']}
];
