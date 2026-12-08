import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit09Example2 {
    public static void main(String[] args) throws Exception {
        Phaser p = new Phaser(1);
        int oldPhase = p.getPhase();
        p.arrive(); // the only registered party arrives
        int newPhase = p.awaitAdvance(oldPhase);
        System.out.println(oldPhase + " -> " + newPhase);
        p.forceTermination();
        System.out.println(p.isTerminated());
    }
}
