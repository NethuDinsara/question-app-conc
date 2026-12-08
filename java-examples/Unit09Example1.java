import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit09Example1 {
    public static void main(String[] args) throws Exception {
        Phaser phaser = new Phaser(2);
        System.out.println(phaser.getPhase());
        phaser.arrive();
        System.out.println(phaser.getUnarrivedParties());
        phaser.arrive();
        System.out.println(phaser.getPhase());
        System.out.println(phaser.getUnarrivedParties());
    }
}
